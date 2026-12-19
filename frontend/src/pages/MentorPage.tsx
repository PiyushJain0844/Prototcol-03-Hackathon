import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  MessageSquareHeart,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import { formatINR } from '@/utils';
import type { LanguageCode, MentorContext, MentorMessage } from '@/types';

const SPEECH_LANG_MAP: Record<LanguageCode, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstance;

export function MentorPage() {
  const { language, setLanguage, backendHealth } = useApp();
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [context, setContext] = useState<MentorContext | null>(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  // Voice Assistant state (graceful fallback when unsupported)
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [speakingId, setSpeakingId] = useState<number | null>(null);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    setVoiceSupported(Boolean(win.SpeechRecognition || win.webkitSpeechRecognition));
    setTtsSupported(typeof window !== 'undefined' && 'speechSynthesis' in window);
    return () => {
      try {
        recognitionRef.current?.stop();
        window.speechSynthesis?.cancel();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  useEffect(() => {
    (async () => {
      const [history, ctx] = await Promise.all([
        api.getMentorHistory().catch(() => []),
        api.getMentorContext(language).catch(() => null),
      ]);
      setMessages(history);
      if (ctx) setContext(ctx);
    })();
  }, [language]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const stopSpeaking = () => {
    try {
      window.speechSynthesis?.cancel();
    } finally {
      setSpeakingId(null);
    }
  };

  const speakText = (msg: MentorMessage) => {
    if (!ttsSupported) {
      setVoiceNotice('Text-to-speech is not supported in this browser.');
      return;
    }
    stopSpeaking();
    const cleanText = msg.content.replace(/\*\*/g, '').replace(/•/g, ',');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = SPEECH_LANG_MAP[(msg.language as LanguageCode) || language] || 'en-IN';
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(msg.id);
    window.speechSynthesis.speak(utterance);
  };

  const toggleMic = () => {
    setVoiceNotice(null);
    if (!voiceSupported) {
      setVoiceNotice('Voice recognition is unavailable in this browser. You can type your question below anytime.');
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!Ctor) return;

    const rec = new Ctor();
    rec.lang = SPEECH_LANG_MAP[language];
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) {
        setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = (ev) => {
      setVoiceNotice(`Microphone error (${ev.error}). You can continue typing normally.`);
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    try {
      rec.start();
    } catch {
      setListening(false);
      setVoiceNotice('Could not access microphone. Please check browser permission or type below.');
    }
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || sending) return;

    const optimistic: MentorMessage = {
      id: Date.now(),
      role: 'user',
      content: clean,
      language,
      topic: 'general',
      source: 'user',
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimistic]);
    setInput('');
    setSending(true);

    try {
      const reply = await api.sendMentorMessage({ message: clean, language });
      setMessages((prev) => [...prev, reply]);
      api.getMentorContext(language).then(setContext).catch(() => {});
    } catch {
      setVoiceNotice('Could not reach the AI Mentor right now. Please confirm the backend server is running.');
    } finally {
      setSending(false);
    }
  };

  const clearChat = async () => {
    stopSpeaking();
    await api.clearMentorHistory();
    const history = await api.getMentorHistory();
    setMessages(history);
  };

  const suggested = context?.suggested_questions || [
    'How should I price my products without undercharging?',
    'How can I find my first 20 local customers?',
    'Explain gross profit vs net profit simply.',
  ];

  return (
    <div className="space-y-5 pb-12">
      <PageHeader
        eyebrow="Contextual Multilingual Guidance & Voice"
        title="Sakhi AI Business Mentor"
        description="Ask in English, Hindi, or Marathi by typing or speaking. Sakhi AI uses your business profile, roadmap progress, and recorded sales to give practical guidance."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={backendHealth?.ai_mode === 'gemini-live' ? 'success' : 'gold'}>
              <Sparkles className="h-3 w-3" />
              {backendHealth?.ai_mode === 'gemini-live' ? 'Live Gemini AI' : 'Smart Mentor Fallback'}
            </Badge>
            {speakingId !== null && (
              <Button variant="terracotta" size="sm" onClick={stopSpeaking}>
                <Square className="h-3.5 w-3.5" /> Stop Speaking
              </Button>
            )}
            <Button variant="outline" size="sm" onClick={clearChat}>
              <Trash2 className="h-3.5 w-3.5" /> Reset
            </Button>
          </div>
        }
      />

      {voiceNotice && (
        <div className="rounded-2xl border border-gold/50 bg-gold-light/45 px-4 py-2.5 text-xs font-medium text-forest-900 flex items-center gap-2">
          <AlertCircle className="h-4 w-4 shrink-0" /> {voiceNotice}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Contextual Guidance Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="bg-forest-gradient text-ivory border-transparent">
            <CardHeader className="pb-3">
              <CardTitle className="text-ivory text-base">Active Business Context</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs text-ivory/85">
              <p>
                <span className="text-gold font-semibold">Venture:</span>{' '}
                {context?.active_business || 'Exploring ideas'}
              </p>
              <p>
                <span className="text-gold font-semibold">Budget:</span>{' '}
                {context?.budget != null ? formatINR(context.budget) : 'Not set yet'}
              </p>
              <p>
                <span className="text-gold font-semibold">Roadmap Progress:</span>{' '}
                {context?.roadmap_progress_pct ?? 0}% complete
              </p>
              <p>
                <span className="text-gold font-semibold">Actual Recorded Sales:</span>{' '}
                {context?.actual_orders_count ?? 0} orders ({formatINR(context?.actual_revenue ?? 0)})
              </p>
              {context?.latest_financial_summary && (
                <p>
                  <span className="text-gold font-semibold">Simulator Ref:</span>{' '}
                  {context.latest_financial_summary}
                </p>
              )}
              {Boolean(context?.pending_marketing_tasks) && (
                <div className="rounded-xl bg-white/10 border border-gold/30 p-2.5 text-gold-light mt-2 space-y-1.5">
                  <p>
                    Tip: You have {context?.pending_marketing_tasks} pending marketing/branding task(s) in your 30-day roadmap!
                  </p>
                  <div className="flex flex-wrap gap-2 pt-0.5">
                    <Link to="/roadmap" className="inline-flex items-center gap-1 font-bold underline underline-offset-2 text-ivory hover:text-gold">
                      Open Roadmap <ArrowRight className="h-3 w-3" />
                    </Link>
                    <Link to="/marketing-studio" className="inline-flex items-center gap-1 font-bold underline underline-offset-2 text-ivory hover:text-gold">
                      Marketing Studio <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              )}
              <p className="text-[10px] text-ivory/60 pt-1">
                Privacy-first: Only summarized business attributes are used — never raw private credentials.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Voice Language & Mode</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-3 gap-1.5">
                {(['en', 'hi', 'mr'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`rounded-xl py-2 text-xs font-semibold border transition-all ${
                      language === code
                        ? 'bg-forest-600 text-ivory border-forest-600'
                        : 'bg-white text-forest-800 border-forest-200 hover:bg-sage/60'
                    }`}
                  >
                    {code === 'en' ? 'English' : code === 'hi' ? 'हिंदी' : 'मराठी'}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-charcoal/65 leading-relaxed">
                {voiceSupported
                  ? `Voice-to-text ready (${SPEECH_LANG_MAP[language]}). Click the microphone icon to speak.`
                  : 'Browser voice recognition unavailable — typing works fully everywhere.'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Suggested Questions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {suggested.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendMessage(q)}
                  className="w-full text-left rounded-xl border border-forest-100 bg-ivory/75 px-3 py-2 text-xs font-medium text-forest-800 hover:bg-sage/55 hover:border-forest-300 transition-colors"
                >
                  {q}
                </button>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Conversational Chat Panel */}
        <Card className="lg:col-span-8 flex flex-col h-[580px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-ivory/40">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                      isUser
                        ? 'bg-forest-600 text-ivory rounded-br-md'
                        : 'bg-white border border-forest-100 text-charcoal rounded-bl-md'
                    }`}
                  >
                    {!isUser && (
                      <div className="flex items-center justify-between gap-3 mb-1.5">
                        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-700">
                          <MessageSquareHeart className="h-3.5 w-3.5 text-terracotta" />
                          Sakhi AI • {msg.language.toUpperCase()}
                        </span>
                        {ttsSupported && (
                          <button
                            type="button"
                            onClick={() => (speakingId === msg.id ? stopSpeaking() : speakText(msg))}
                            className="inline-flex items-center gap-1 rounded-full bg-sage/70 px-2.5 py-0.5 text-[10px] font-bold text-forest-800 hover:bg-sage"
                            aria-label={speakingId === msg.id ? 'Stop speaking' : 'Play response'}
                          >
                            {speakingId === msg.id ? <Square className="h-2.5 w-2.5" /> : <Volume2 className="h-3 w-3" />}
                            {speakingId === msg.id ? 'Stop' : 'Listen'}
                          </button>
                        )}
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              );
            })}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl bg-white border border-forest-100 px-4 py-3 text-sm text-forest-700 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-forest-600 animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-gold animate-bounce [animation-delay:0.15s]" />
                  <span className="h-2 w-2 rounded-full bg-terracotta animate-bounce [animation-delay:0.3s]" />
                  <span className="text-xs font-medium ml-1">Sakhi AI is preparing guidance...</span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="border-t border-forest-100 bg-white p-3.5 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={toggleMic}
              aria-label={listening ? 'Stop listening' : 'Speak your question'}
              title={voiceSupported ? 'Voice input' : 'Voice unavailable in this browser'}
              className={`flex h-11 w-11 items-center justify-center rounded-xl border transition-all shrink-0 ${
                listening
                  ? 'bg-red-600 text-white border-red-600 animate-pulse'
                  : voiceSupported
                    ? 'bg-sage/75 text-forest-800 border-forest-200 hover:bg-sage'
                    : 'bg-gray-100 text-gray-400 border-gray-200'
              }`}
            >
              {listening ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={listening ? 'Listening... speak now' : 'Ask about pricing, customers, marketing, or expenses...'}
              className="flex-1"
            />
            <Button type="submit" disabled={sending || !input.trim()} className="px-5 h-11">
              Send <Send className="h-4 w-4" />
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

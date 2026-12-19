import { useEffect, useRef, useState } from 'react';
import { MessageSquareHeart, Send, Sparkles, Trash2 } from 'lucide-react';
import { api } from '@/services/api';
import { useApp } from '@/context/AppContext';
import { PageHeader } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/feedback';
import type { MentorMessage } from '@/types';

const QUICK_PROMPTS = [
  'How should I price my homemade products for healthy profit?',
  'Which collateral-free government loan fits a ₹30,000 budget?',
  'How can I get my first 25 local orders using WhatsApp?',
  'Give me a 7-day soft launch plan in simple steps.',
];

export function MentorPage() {
  const { language, backendHealth } = useApp();
  const [messages, setMessages] = useState<MentorMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    (async () => {
      const history = await api.getMentorHistory().catch(() => []);
      setMessages(history);
    })();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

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
    } finally {
      setSending(false);
    }
  };

  const clearChat = async () => {
    await api.clearMentorHistory();
    const history = await api.getMentorHistory();
    setMessages(history);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Continuous Multilingual Guidance"
        title="Sakhi AI Entrepreneurship Mentor"
        description="Ask questions about pricing, marketing, Mudra loans, packaging, or scaling — in English, Hindi, or Marathi."
        actions={
          <div className="flex items-center gap-2">
            <Badge variant="gold">
              <Sparkles className="h-3 w-3" />
              {backendHealth?.ai_mode === 'gemini-live' ? 'Gemini AI Connected' : 'Smart Mentor Ready'}
            </Badge>
            <Button variant="outline" size="sm" onClick={clearChat}>
              <Trash2 className="h-3.5 w-3.5" /> Reset
            </Button>
          </div>
        }
      />

      {/* Quick prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => sendMessage(q)}
            className="rounded-full border border-forest-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-forest-800 hover:bg-sage/60 transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat panel */}
      <Card className="flex flex-col h-[540px] overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-ivory/40">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[74%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-sm ${
                    isUser
                      ? 'bg-forest-600 text-ivory rounded-br-md'
                      : 'bg-white border border-forest-100 text-charcoal rounded-bl-md'
                  }`}
                >
                  {!isUser && (
                    <div className="flex items-center gap-1.5 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-forest-700">
                      <MessageSquareHeart className="h-3.5 w-3.5 text-terracotta" />
                      Sakhi AI • {msg.language.toUpperCase()}
                    </div>
                  )}
                  {msg.content}
                </div>
              </div>
            );
          })}
          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl bg-white border border-forest-100 px-4 py-3 text-sm text-forest-700">
                Sakhi AI is thinking...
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
          className="border-t border-forest-100 bg-white p-3.5 flex gap-2.5"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Sakhi AI anything about starting or growing your business..."
            className="flex-1"
          />
          <Button type="submit" disabled={sending || !input.trim()} className="px-5">
            Send <Send className="h-4 w-4" />
          </Button>
        </form>
      </Card>
    </div>
  );
}

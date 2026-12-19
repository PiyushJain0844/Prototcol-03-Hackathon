import { lazy, Suspense, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Globe2,
  Landmark,
  Lightbulb,
  Map,
  Megaphone,
  MessageSquareHeart,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const HeroScene3D = lazy(() => import('@/components/three/HeroScene3D'));
import { Badge } from '@/components/ui/feedback';
import { useApp } from '@/context/AppContext';
import { UI_STRINGS } from '@/utils';
import type { LanguageCode } from '@/types';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.08, ease: 'easeOut' },
  }),
};

export function LandingPage() {
  const { language, setLanguage } = useApp();
  const [previewTab, setPreviewTab] = useState<'discover' | 'finance' | 'roadmap' | 'mentor'>('discover');
  const t = UI_STRINGS[language];

  const steps = [
    {
      num: '01',
      title: 'Share Your Skills & Budget',
      desc: 'Tell us what you love doing, your location, preferred language, and starting budget in under 2 minutes.',
      icon: Sparkles,
    },
    {
      num: '02',
      title: 'Discover & Simulate Ideas',
      desc: 'Explore practical venture matches and stress-test investment, margins, and break-even timelines.',
      icon: Calculator,
    },
    {
      num: '03',
      title: 'Build Brand & Launch Copy',
      desc: 'Create your business name, color palette, WhatsApp/Instagram content, and 90-day checklist.',
      icon: Palette,
    },
    {
      num: '04',
      title: 'Grow With Sakhi AI & Schemes',
      desc: 'Track monthly profits, chat with your multilingual mentor, and unlock Mudra or PMEGP funding.',
      icon: TrendingUp,
    },
  ];

  const features = [
    {
      title: 'AI Idea Discovery',
      desc: 'Curated, realistic startup ideas matched to your skills, local demand, and starting capital.',
      icon: Lightbulb,
      to: '/discover',
      tone: 'bg-sage/80 text-forest-800',
    },
    {
      title: 'Financial Feasibility Simulator',
      desc: 'Live unit economics, 12-month projections, ROI, and break-even charts powered by Recharts.',
      icon: Calculator,
      to: '/business-simulator',
      tone: 'bg-gold-light/80 text-forest-900',
    },
    {
      title: '90-Day Launch Roadmap',
      desc: 'Actionable weekly milestones from validation to Udyam registration and first 50 orders.',
      icon: Map,
      to: '/roadmap',
      tone: 'bg-terracotta-light/70 text-terracotta-dark',
    },
    {
      title: 'Brand Identity Studio',
      desc: 'Generate memorable business names, taglines, color systems, and packaging concepts instantly.',
      icon: Palette,
      to: '/brand-studio',
      tone: 'bg-sage/80 text-forest-800',
    },
    {
      title: 'Multilingual Marketing Studio',
      desc: 'Ready-to-post WhatsApp broadcasts, Instagram captions, hashtags, and poster copy in EN, HI & MR.',
      icon: Megaphone,
      to: '/marketing-studio',
      tone: 'bg-gold-light/80 text-forest-900',
    },
    {
      title: 'Sakhi AI Mentor & Schemes',
      desc: 'Continuous guidance plus searchable funding schemes like Mudra, Stand-Up India, and Lakhpati Didi.',
      icon: MessageSquareHeart,
      to: '/mentor',
      tone: 'bg-terracotta-light/70 text-terracotta-dark',
    },
  ];

  const benefits = [
    {
      title: 'Zero guesswork before investing',
      desc: 'Validate real costs, selling prices, and break-even units before risking household savings.',
      icon: ShieldCheck,
    },
    {
      title: 'Designed for Indian micro-entrepreneurs',
      desc: 'Rooted in home-based kitchens, boutiques, beauty, handicrafts, tutoring, and local digital services.',
      icon: Users,
    },
    {
      title: 'Direct funding & scheme readiness',
      desc: 'Know which collateral-free loans and women-focused subsidies fit your business stage.',
      icon: Landmark,
    },
  ];

  const languages: { code: LanguageCode; name: string; sample: string; note: string }[] = [
    {
      code: 'en',
      name: 'English',
      sample: '“Turn your culinary talent into a profitable weekly meal studio.”',
      note: 'Full UI, AI mentor, simulator & marketing copy',
    },
    {
      code: 'hi',
      name: 'हिंदी (Hindi)',
      sample: '“अपने हुनर को एक सफल और आत्मनिर्भर व्यवसाय में बदलें।”',
      note: 'ब्रांड नाम, व्हाट्सऐप पोस्ट और सखी AI मार्गदर्शन',
    },
    {
      code: 'mr',
      name: 'मराठी (Marathi)',
      sample: '“तुमच्या कौशल्याला आधुनिक उद्योगाचे रूप द्या.”',
      note: 'व्यवसाय कल्पना, किंमत गणित आणि मराठी मार्केटिंग मजकूर',
    },
  ];

  return (
    <div className="overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative bg-hero-gradient border-b border-forest-100/80">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={fadeUp}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="section-eyebrow">
                  <Sparkles className="h-3.5 w-3.5 text-terracotta" />
                  AI Entrepreneurship Companion
                </span>
                <Badge variant="gold">EN • हिंदी • मराठी</Badge>
              </div>

              <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.08] text-forest-800">
                {t.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-charcoal/75 leading-relaxed max-w-xl">
                {t.heroSub}
              </p>

              <p className="text-sm font-bold tracking-wide text-terracotta-dark italic">
                “{t.tagline}”
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link to="/onboarding">
                  <Button size="lg" className="shadow-elevated">
                    {t.startJourney}
                    <ArrowRight className="h-4.5 w-4.5" />
                  </Button>
                </Link>
                <Link to="/dashboard">
                  <Button variant="outline" size="lg">
                    {t.exploreWorkspace}
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-md border-t border-forest-200/70">
                <div>
                  <p className="font-editorial text-2xl font-bold text-forest-800">12+</p>
                  <p className="text-xs text-charcoal/65 font-medium">Startup Modules</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-bold text-forest-800">3</p>
                  <p className="text-xs text-charcoal/65 font-medium">Indian Languages</p>
                </div>
                <div>
                  <p className="font-editorial text-2xl font-bold text-forest-800">8+</p>
                  <p className="text-xs text-charcoal/65 font-medium">Govt. Schemes</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              className="lg:col-span-6"
            >
              <Suspense
                fallback={
                  <div className="h-[340px] sm:h-[430px] lg:h-[490px] w-full rounded-3xl bg-sage/35 border border-forest-100 flex flex-col items-center justify-center gap-3 animate-pulse">
                    <Sparkles className="h-10 w-10 text-forest-600/70" />
                    <p className="text-xs font-semibold text-forest-800/70">Loading 3D studio preview...</p>
                  </div>
                }
              >
                <HeroScene3D />
              </Suspense>
            </motion.div>
          </div>
        </div>
      </section>

      {/* PRODUCT PREVIEW — Actual UdyamSakhi Modules */}
      <section className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-forest-100 bg-white p-6 sm:p-10 shadow-soft">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <span className="section-eyebrow mb-2.5">Inside UdyamSakhi</span>
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-forest-800">
                Preview the real workspace built for clarity
              </h2>
            </div>
            <div className="inline-flex flex-wrap gap-1.5 rounded-2xl bg-ivory p-1 border border-forest-100">
              {(
                [
                  { k: 'discover', l: 'Idea Discovery' },
                  { k: 'finance', l: 'Simulator' },
                  { k: 'roadmap', l: '30-Day Plan' },
                  { k: 'mentor', l: 'Sakhi AI' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.k}
                  type="button"
                  onClick={() => setPreviewTab(tab.k)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    previewTab === tab.k ? 'bg-forest-600 text-ivory' : 'text-forest-800 hover:bg-sage/60'
                  }`}
                >
                  {tab.l}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12 items-center rounded-2xl bg-ivory/80 border border-forest-100 p-5 sm:p-7">
            {previewTab === 'discover' && (
              <>
                <div className="lg:col-span-7 space-y-3">
                  <Badge variant="gold">Opportunity Engine</Badge>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-forest-800">
                    Combines complementary skills into realistic ventures
                  </h3>
                  <p className="text-sm text-charcoal/75 leading-relaxed">
                    Instead of generic lists, UdyamSakhi analyzes skill clusters (e.g., Tailoring + Embroidery → Custom Blouse Studio, Alterations, Ethnic Accessories) with transparent feasibility weights and side-by-side comparison.
                  </p>
                  <Link to="/discover"><Button size="sm" className="mt-2">Try Idea Discovery <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-white border border-forest-100 p-4 space-y-2 text-xs shadow-sm">
                  <p className="font-bold text-forest-800">Every recommendation includes:</p>
                  <p>• Target customers & required skills</p>
                  <p>• Equipment, raw materials & starting prices</p>
                  <p>• Transparent 5-factor feasibility score</p>
                  <p>• “Why this business suits you” explanation</p>
                </div>
              </>
            )}
            {previewTab === 'finance' && (
              <>
                <div className="lg:col-span-7 space-y-3">
                  <Badge variant="gold">Financial Intelligence</Badge>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-forest-800">
                    Calculate costs, pricing & break-even before spending
                  </h3>
                  <p className="text-sm text-charcoal/75 leading-relaxed">
                    Edit startup cost line items, compute gross-margin pricing with step-by-step math, and test Conservative, Moderate, and Optimistic hypothetical scenarios with interactive sliders and Recharts curves.
                  </p>
                  <Link to="/business-simulator"><Button size="sm" className="mt-2">Open Simulator <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-white border border-forest-100 p-4 space-y-2 text-xs shadow-sm">
                  <p className="font-bold text-forest-800">Strict financial distinction:</p>
                  <p>• One-time Startup Investment</p>
                  <p>• Monthly Operating Expenses</p>
                  <p>• Gross Profit vs Net Profit / Loss</p>
                  <p>• Zero/negative contribution break-even alerts</p>
                </div>
              </>
            )}
            {previewTab === 'roadmap' && (
              <>
                <div className="lg:col-span-7 space-y-3">
                  <Badge variant="gold">30-Day Launch Roadmap</Badge>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-forest-800">
                    Six structured phases with saved task progress
                  </h3>
                  <p className="text-sm text-charcoal/75 leading-relaxed">
                    Move calmly from Business Planning (Days 1–5) to Resource Prep, Product Development, Branding, Customer Outreach, and Feedback Improvement (Days 26–30), each with practical step-by-step instructions.
                  </p>
                  <Link to="/roadmap"><Button size="sm" className="mt-2">View 30-Day Roadmap <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-white border border-forest-100 p-4 space-y-2 text-xs shadow-sm">
                  <p className="font-bold text-forest-800">Connected studio handoffs:</p>
                  <p>• Roadmap → Brand Studio (name, palette, logos)</p>
                  <p>• Brand Studio → Marketing Studio (EN/HI/MR copy)</p>
                  <p>• Progress synced automatically to Dashboard</p>
                </div>
              </>
            )}
            {previewTab === 'mentor' && (
              <>
                <div className="lg:col-span-7 space-y-3">
                  <Badge variant="gold">Sakhi AI & Voice</Badge>
                  <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-forest-800">
                    Contextual mentoring in English, Hindi & Marathi
                  </h3>
                  <p className="text-sm text-charcoal/75 leading-relaxed">
                    Sakhi AI reads your selected venture, budget, latest simulator estimate, and pending roadmap tasks to give plain-language examples — with optional browser speech-to-text and read-aloud controls.
                  </p>
                  <Link to="/mentor"><Button size="sm" className="mt-2">Ask Sakhi AI <ArrowRight className="h-3.5 w-3.5" /></Button></Link>
                </div>
                <div className="lg:col-span-5 rounded-2xl bg-white border border-forest-100 p-4 space-y-2 text-xs shadow-sm">
                  <p className="font-bold text-forest-800">Built for real accessibility:</p>
                  <p>• Simple explanations without business jargon</p>
                  <p>• Optional microphone & text-to-speech playback</p>
                  <p>• Honest Demo Mode fallback when key is unset</p>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="section-eyebrow mb-3">How It Works</span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-forest-800">
            Four guided steps from idea spark to independent income
          </h2>
          <p className="mt-3 text-charcoal/70">
            Every workflow is simplified, jargon-free, and backed by persistent local data and AI guidance.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.num}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
                variants={fadeUp}
                className="surface-card-hover p-6 relative"
              >
                <div className="flex items-center justify-between mb-5">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest-600 text-gold shadow-soft">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-editorial text-3xl font-bold text-sage">{step.num}</span>
                </div>
                <h3 className="text-lg font-bold text-forest-800">{step.title}</h3>
                <p className="mt-2 text-sm text-charcoal/70 leading-relaxed">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* PLATFORM FEATURES */}
      <section id="features" className="bg-sage/35 border-y border-forest-100/90 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="section-eyebrow mb-3">Platform Capabilities</span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-forest-800">
                Everything a first-time founder needs in one studio
              </h2>
            </div>
            <Link to="/discover">
              <Button variant="outline">
                Explore All Tools <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feat, i) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  custom={i}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                >
                  <Link to={feat.to} className="block h-full surface-card-hover p-6 group">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl mb-4 ${feat.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-lg font-bold text-forest-800 group-hover:text-forest-600 transition-colors">
                      {feat.title}
                    </h3>
                    <p className="mt-2 text-sm text-charcoal/70 leading-relaxed">{feat.desc}</p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-forest-700 group-hover:translate-x-1 transition-transform">
                      Launch module <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* BENEFITS FOR WOMEN ENTREPRENEURS */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5">
            <span className="section-eyebrow mb-3">Why UdyamSakhi</span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-forest-800 leading-tight">
              Built for real confidence, financial safety, and lasting growth
            </h2>
            <p className="mt-4 text-charcoal/75 leading-relaxed">
              Most business advice assumes big budgets and complex spreadsheets. UdyamSakhi meets
              women where they are — honoring home responsibilities, local community strength, and
              smart phased growth.
            </p>
            <div className="mt-6 space-y-2.5">
              {[
                'Practical ₹5,000 to ₹5,00,000 launch pathways',
                'Instant unit profit & break-even protection',
                'Actionable WhatsApp-first marketing campaigns',
                'Free Udyam & collateral-free loan checklists',
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5 text-sm font-medium text-forest-800">
                  <CheckCircle2 className="h-4.5 w-4.5 text-forest-600 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 grid gap-5 sm:grid-cols-2">
            {benefits.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className={`surface-card p-6 ${idx === 2 ? 'sm:col-span-2 bg-forest-gradient text-ivory border-transparent' : ''}`}
                >
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl mb-4 ${
                      idx === 2 ? 'bg-gold/20 text-gold' : 'bg-sage text-forest-800'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className={`text-lg font-bold ${idx === 2 ? 'text-ivory' : 'text-forest-800'}`}>
                    {b.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${idx === 2 ? 'text-ivory/80' : 'text-charcoal/70'}`}>
                    {b.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* LANGUAGE ACCESSIBILITY */}
      <section id="languages" className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-forest-100 bg-white p-8 sm:p-12 shadow-soft">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
            <div>
              <span className="section-eyebrow mb-3">
                <Globe2 className="h-3.5 w-3.5" /> Multilingual First
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-forest-800">
                Guidance in the language you think and dream in
              </h2>
            </div>
            <p className="text-sm text-charcoal/65 max-w-sm">
              Click any language card below to switch the live experience immediately.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {languages.map((lang) => {
              const active = language === lang.code;
              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => setLanguage(lang.code)}
                  className={`text-left rounded-2xl p-6 border-2 transition-all ${
                    active
                      ? 'border-forest-600 bg-sage/45 shadow-soft'
                      : 'border-forest-100 bg-ivory/60 hover:border-forest-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-editorial text-xl font-bold text-forest-800">{lang.name}</span>
                    {active && <Badge variant="forest">Active</Badge>}
                  </div>
                  <p className="text-sm font-medium text-forest-900/85 italic">{lang.sample}</p>
                  <p className="mt-3 text-xs text-charcoal/65">{lang.note}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-6">
        <div className="rounded-3xl bg-forest-gradient p-8 sm:p-14 text-center text-ivory shadow-elevated relative overflow-hidden">
          <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-gold/15 blur-3xl" />
          <div className="absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-terracotta/20 blur-3xl" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <Badge variant="gold" className="mb-4">Ready to Build Your Venture?</Badge>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold">
              Your skill already has value. Let’s build your startup around it.
            </h2>
            <p className="mt-3 text-ivory/80">
              Complete a 2-minute profile and unlock tailored business ideas, financial simulations,
              branding, and funding support.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3.5">
              <Link to="/onboarding">
                <Button variant="gold" size="lg">
                  Begin Onboarding <ArrowRight className="h-4.5 w-4.5" />
                </Button>
              </Link>
              <Link to="/mentor">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white/10 text-ivory border-white/25 hover:bg-white/20"
                >
                  Ask Sakhi AI
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

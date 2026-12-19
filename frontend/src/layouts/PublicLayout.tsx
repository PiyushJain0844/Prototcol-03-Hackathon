import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { BrandLogo, LanguageSwitcher } from '@/components/BrandElements';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/feedback';
import { useApp } from '@/context/AppContext';
import { UI_STRINGS } from '@/utils';

type FooterModal = 'about' | 'contact' | 'privacy' | 'terms' | null;

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [footerModal, setFooterModal] = useState<FooterModal>(null);
  const { language } = useApp();
  const t = UI_STRINGS[language];

  const navItems = [
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Features', href: '/#features' },
    { label: 'Languages', href: '/#languages' },
    { label: 'Schemes', href: '/schemes' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-ivory text-charcoal">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <header className="sticky top-0 z-40 border-b border-forest-100/80 bg-ivory/85 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <BrandLogo />

          <nav className="hidden md:flex items-center gap-7">
            {navItems.map((item) =>
              item.href.startsWith('/#') ? (
                <a
                  key={item.label}
                  href={item.href}
                  className="text-sm font-semibold text-forest-800/80 hover:text-forest-800 transition-colors"
                >
                  {item.label}
                </a>
              ) : (
                <Link
                  key={item.label}
                  to={item.href}
                  className="text-sm font-semibold text-forest-800/80 hover:text-forest-800 transition-colors"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <LanguageSwitcher />
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                {t.navDashboard}
              </Button>
            </Link>
            <Link to="/onboarding">
              <Button size="sm">
                {t.startJourney}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded-xl p-2 text-forest-800 hover:bg-sage/60"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-forest-100 bg-ivory px-4 py-4 space-y-3">
            <LanguageSwitcher className="w-full justify-center" />
            <div className="flex flex-col space-y-2 pt-1">
              {navItems.map((item) =>
                item.href.startsWith('/#') ? (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-forest-800 hover:bg-sage/50"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    to={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-forest-800 hover:bg-sage/50"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="flex gap-2 pt-2">
                <Link to="/dashboard" className="flex-1" onClick={() => setMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    {t.navDashboard}
                  </Button>
                </Link>
                <Link to="/onboarding" className="flex-1" onClick={() => setMenuOpen(false)}>
                  <Button className="w-full">{t.startJourney}</Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1" tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="bg-emeraldDeep text-ivory/90 mt-16">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <div className="inline-flex items-center gap-2.5">
                <span className="font-editorial text-2xl font-bold text-ivory">
                  Udyam<span className="text-gold">Sakhi</span>
                </span>
              </div>
              <p className="mt-3 max-w-md text-sm text-ivory/75 leading-relaxed">
                {t.tagline} Built to empower women entrepreneurs across India with practical AI
                planning, financial clarity, and multilingual support in English, Hindi, and Marathi.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-ivory/75">
                <li><Link to="/discover" className="hover:text-ivory">Idea Discovery</Link></li>
                <li><Link to="/business-simulator" className="hover:text-ivory">Business Simulator</Link></li>
                <li><Link to="/brand-studio" className="hover:text-ivory">Brand Studio</Link></li>
                <li><Link to="/marketing-studio" className="hover:text-ivory">Marketing Studio</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gold mb-3">Support</h4>
              <ul className="space-y-2 text-sm text-ivory/75">
                <li><Link to="/mentor" className="hover:text-ivory">Sakhi AI Mentor</Link></li>
                <li><Link to="/schemes" className="hover:text-ivory">Government Schemes</Link></li>
                <li><Link to="/roadmap" className="hover:text-ivory">90-Day Launch Roadmap</Link></li>
                <li><Link to="/onboarding" className="hover:text-ivory">Founder Onboarding</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/65">
            <span>© {new Date().getFullYear()} UdyamSakhi. Built for women entrepreneurs.</span>
            <div className="flex flex-wrap items-center gap-4">
              {(
                [
                  { k: 'about', l: 'About' },
                  { k: 'contact', l: 'Contact' },
                  { k: 'privacy', l: 'Privacy Policy' },
                  { k: 'terms', l: 'Terms' },
                ] as const
              ).map((item) => (
                <button
                  key={item.k}
                  type="button"
                  onClick={() => setFooterModal(item.k)}
                  className="hover:text-ivory underline-offset-4 hover:underline"
                >
                  {item.l}
                </button>
              ))}
              <span className="text-ivory/45">English • हिंदी • मराठी</span>
            </div>
          </div>
        </div>
      </footer>

      <Dialog
        open={footerModal !== null}
        onClose={() => setFooterModal(null)}
        title={
          footerModal === 'about'
            ? 'About UdyamSakhi'
            : footerModal === 'contact'
              ? 'Contact & Support'
              : footerModal === 'privacy'
                ? 'Privacy Policy'
                : 'Terms of Use'
        }
      >
        <div className="text-sm text-charcoal/80 leading-relaxed space-y-3">
          {footerModal === 'about' && (
            <p>
              UdyamSakhi (“From Skills to Startups. From Ideas to Independence.”) is a multilingual
              AI entrepreneurship companion created to help women transform everyday skills into
              practical, financially clear small businesses.
            </p>
          )}
          {footerModal === 'contact' && (
            <p>
              For hackathon evaluation, feedback, or feature requests, reach the project team via
              the connected GitHub repository or raise an issue directly in the repo.
            </p>
          )}
          {footerModal === 'privacy' && (
            <p>
              Your onboarding profile, saved ideas, simulations, and orders are stored inside the
              application database solely to personalize your workspace. API keys remain strictly
              server-side and are never exposed to the browser. Avoid entering sensitive personal
              identifiers (such as Aadhaar/PAN numbers) into free-text chat fields.
            </p>
          )}
          {footerModal === 'terms' && (
            <p>
              All feasibility scores, financial simulations, and AI suggestions are indicative
              educational guidance — never financial, legal, or guaranteed income advice. Always
              verify government scheme rules and eligibility directly on official .gov.in portals.
            </p>
          )}
          <div className="flex justify-end pt-2">
            <Button size="sm" onClick={() => setFooterModal(null)}>Close</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

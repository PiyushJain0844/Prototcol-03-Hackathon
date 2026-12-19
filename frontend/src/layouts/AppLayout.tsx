import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Lightbulb,
  Calculator,
  Map,
  Palette,
  Megaphone,
  MessageSquareHeart,
  TrendingUp,
  Landmark,
  Settings,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { BrandLogo, LanguageSwitcher } from '@/components/BrandElements';
import { useApp } from '@/context/AppContext';
import { cn, UI_STRINGS } from '@/utils';

export function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { language, profile, backendHealth } = useApp();
  const location = useLocation();
  const t = UI_STRINGS[language];

  const navLinks = [
    { to: '/dashboard', label: t.navDashboard, icon: LayoutDashboard },
    { to: '/discover', label: t.navDiscover, icon: Lightbulb },
    { to: '/business-simulator', label: t.navSimulator, icon: Calculator },
    { to: '/roadmap', label: t.navRoadmap, icon: Map },
    { to: '/brand-studio', label: t.navBrand, icon: Palette },
    { to: '/marketing-studio', label: t.navMarketing, icon: Megaphone },
    { to: '/mentor', label: t.navMentor, icon: MessageSquareHeart },
    { to: '/growth', label: t.navGrowth, icon: TrendingUp },
    { to: '/schemes', label: t.navSchemes, icon: Landmark },
    { to: '/settings', label: t.navSettings, icon: Settings },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col bg-emeraldDeep text-ivory">
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gold/20 text-gold border border-gold/30">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          <NavLink to="/" className="font-editorial text-xl font-bold text-ivory">
            Udyam<span className="text-gold">Sakhi</span>
          </NavLink>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-ivory/70 hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navLinks.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                isActive
                  ? 'bg-ivory text-forest-800 font-semibold shadow-soft'
                  : 'text-ivory/80 hover:bg-white/10 hover:text-ivory'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="rounded-2xl bg-white/10 p-3.5">
          <p className="text-[11px] uppercase tracking-wider text-gold font-semibold">
            {profile?.name ? `Founder • ${profile.name}` : 'Welcome, Founder'}
          </p>
          <p className="text-xs text-ivory/75 mt-1 truncate">
            {profile?.active_business_title || 'Explore ideas to begin'}
          </p>
          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ivory/65">
            <span
              className={cn(
                'h-2 w-2 rounded-full',
                backendHealth ? 'bg-emerald-400' : 'bg-amber-400'
              )}
            />
            <span>
              {backendHealth
                ? backendHealth.ai_mode === 'gemini-live'
                  ? 'Gemini AI Live'
                  : 'Smart Fallback Ready'
                : 'Connecting API...'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F3E8]">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-emeraldDeep/50 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-forest-100/80 bg-ivory/90 backdrop-blur-md px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-xl p-2 text-forest-800 hover:bg-sage/60"
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="lg:hidden">
              <BrandLogo compact />
            </div>
            <p className="hidden sm:block text-sm font-medium text-charcoal/70 truncate">
              {t.tagline}
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <LanguageSwitcher />
          </div>
        </header>

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 py-6 pb-24 lg:pb-8 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto"
        >
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </main>

        {/* Thumb-friendly Mobile Bottom Navigation */}
        <nav
          aria-label="Mobile quick navigation"
          className="lg:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-forest-100 bg-ivory/95 backdrop-blur-md px-2 py-1.5 shadow-[0_-8px_24px_-12px_rgba(13,53,40,0.18)]"
        >
          <div className="grid grid-cols-5 gap-1">
            {[
              { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
              { to: '/discover', label: 'Ideas', icon: Lightbulb },
              { to: '/business-simulator', label: 'Finance', icon: Calculator },
              { to: '/roadmap', label: 'Roadmap', icon: Map },
              { to: '/mentor', label: 'Mentor', icon: MessageSquareHeart },
            ].map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center justify-center rounded-xl min-h-[48px] px-1 text-[10px] font-semibold transition-colors',
                    isActive
                      ? 'bg-forest-600 text-ivory shadow-sm'
                      : 'text-forest-800/75 hover:bg-sage/60'
                  )
                }
              >
                <Icon className="h-4.5 w-4.5 mb-0.5" />
                <span>{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      </div>
    </div>
  );
}

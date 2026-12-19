import React from 'react';
import { Globe, Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { cn, LANGUAGE_META } from '@/utils';
import type { LanguageCode } from '@/types';

export function BrandLogo({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  return (
    <Link to="/" className={cn('inline-flex items-center gap-2.5 group', className)}>
      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest-gradient text-gold shadow-soft group-hover:scale-105 transition-transform">
        <Sprout className="h-5 w-5" />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-editorial text-xl font-bold text-forest-800">
            Udyam<span className="text-terracotta">Sakhi</span>
          </span>
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-forest-700/70 mt-0.5">
            Entrepreneur AI
          </span>
        </span>
      )}
    </Link>
  );
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { language, setLanguage } = useApp();
  const options: LanguageCode[] = ['en', 'hi', 'mr'];

  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-forest-200/80 bg-white/85 p-1 shadow-sm',
        className
      )}
      role="group"
      aria-label="Select preferred language"
    >
      <Globe className="h-3.5 w-3.5 text-forest-700 ml-1.5 mr-0.5 hidden sm:block" />
      {options.map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLanguage(code)}
          className={cn(
            'rounded-full px-2.5 py-1 text-xs font-semibold transition-all',
            language === code
              ? 'bg-forest-600 text-ivory shadow-sm'
              : 'text-forest-800/75 hover:bg-sage/60'
          )}
        >
          {LANGUAGE_META[code].native}
        </button>
      ))}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-6 sm:mb-8">
      <div>
        {eyebrow && <span className="section-eyebrow mb-2.5">{eyebrow}</span>}
        <h1 className="font-editorial text-2xl sm:text-3xl lg:text-4xl font-semibold text-forest-800">
          {title}
        </h1>
        {description && (
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-charcoal/70 leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = 'forest',
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ReactNode;
  accent?: 'forest' | 'gold' | 'terracotta' | 'sage';
}) {
  const accentStyles = {
    forest: 'bg-forest-600 text-ivory',
    gold: 'bg-gold-light text-forest-900',
    terracotta: 'bg-terracotta-light text-terracotta-dark',
    sage: 'bg-sage text-forest-800',
  };

  return (
    <div className="surface-card-hover p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-charcoal/55">{label}</p>
          <p className="mt-2 font-editorial text-2xl sm:text-3xl font-bold text-forest-800">
            {value}
          </p>
          {hint && <p className="mt-1.5 text-xs text-forest-700/80 font-medium">{hint}</p>}
        </div>
        <div
          className={cn(
            'flex h-11 w-11 items-center justify-center rounded-2xl shrink-0',
            accentStyles[accent]
          )}
        >
          {icon}
        </div>
      </div>
    </div>
  );
}

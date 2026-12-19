import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Badge, Dialog } from '@/components/ui/feedback';
import { LanguageSwitcher, StatCard } from '@/components/BrandElements';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { resolveApiBaseUrl } from '@/services/api';
import { formatCompactINR, formatINR, UI_STRINGS } from '@/utils';

describe('Production API Base URL Configuration', () => {
  it('never falls back to localhost in production builds', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(resolveApiBaseUrl('', true)).toBe('/api');
    expect(resolveApiBaseUrl('https://udyamsakhi-api.onrender.com', true)).toBe(
      'https://udyamsakhi-api.onrender.com/api'
    );
    expect(resolveApiBaseUrl('https://udyamsakhi-api.onrender.com/api/', true)).toBe(
      'https://udyamsakhi-api.onrender.com/api'
    );
    expect(resolveApiBaseUrl('', false)).toBe('http://127.0.0.1:8000/api');
    warnSpy.mockRestore();
  });
});

describe('Currency & Multilingual Utilities', () => {
  it('formats Indian Rupees accurately', () => {
    expect(formatINR(25000)).toContain('25,000');
    expect(formatCompactINR(150000)).toBe('₹1.5L');
    expect(formatCompactINR(12500)).toBe('₹12.5K');
    expect(formatCompactINR(850)).toBe('₹850');
  });

  it('provides localized copy for English, Hindi, and Marathi', () => {
    expect(UI_STRINGS.en.tagline).toContain('Skills to Startups');
    expect(UI_STRINGS.hi.tagline.length).toBeGreaterThan(5);
    expect(UI_STRINGS.mr.tagline.length).toBeGreaterThan(5);
  });
});

describe('Reusable UI Components', () => {
  it('renders Button and fires click handler', () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Discover Ideas</Button>);
    const btn = screen.getByRole('button', { name: 'Discover Ideas' });
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders StatCard and Badge properly', () => {
    render(
      <div>
        <Badge variant="gold">Demo Mode</Badge>
        <StatCard label="Monthly Profit" value="₹18,000" hint="Estimated" icon={<span>₹</span>} />
      </div>
    );
    expect(screen.getByText('Demo Mode')).toBeInTheDocument();
    expect(screen.getByText('Monthly Profit')).toBeInTheDocument();
    expect(screen.getByText('₹18,000')).toBeInTheDocument();
  });

  it('opens and closes Dialog cleanly', () => {
    const onClose = vi.fn();
    render(
      <Dialog open={true} onClose={onClose} title="Record Order">
        <p>Dialog Body</p>
      </Dialog>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Record Order')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('switches language via LanguageSwitcher', () => {
    render(
      <BrowserRouter>
        <AppProvider>
          <LanguageSwitcher />
        </AppProvider>
      </BrowserRouter>
    );
    const hindiBtn = screen.getByRole('button', { name: 'हिंदी' });
    fireEvent.click(hindiBtn);
    expect(localStorage.getItem('udyamsakhi_lang')).toBe('hi');
    const marathiBtn = screen.getByRole('button', { name: 'मराठी' });
    fireEvent.click(marathiBtn);
    expect(localStorage.getItem('udyamsakhi_lang')).toBe('mr');
  });

  it('catches rendering errors inside ErrorBoundary', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function BrokenChild(): JSX.Element {
      throw new Error('Intentional test crash');
    }
    render(
      <ErrorBoundary>
        <BrokenChild />
      </ErrorBoundary>
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reload Application/i })).toBeInTheDocument();
    spy.mockRestore();
  });
});

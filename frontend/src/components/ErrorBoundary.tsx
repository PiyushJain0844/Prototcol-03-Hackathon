import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    // Log message type only without leaking sensitive context
    console.error('UI render boundary caught:', error.name);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-ivory p-6">
          <div className="max-w-md w-full rounded-3xl border border-forest-100 bg-white p-8 text-center shadow-elevated space-y-4">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-terracotta-light text-terracotta-dark">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <h1 className="font-editorial text-2xl font-bold text-forest-800">
              Something went wrong
            </h1>
            <p className="text-sm text-charcoal/70 leading-relaxed">
              UdyamSakhi ran into an unexpected display issue. Reloading the page usually fixes it immediately.
            </p>
            <Button onClick={() => window.location.reload()} className="w-full">
              <RotateCcw className="h-4 w-4" /> Reload Application
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

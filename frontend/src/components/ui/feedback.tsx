import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/utils';

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-sage/85 text-forest-800 border border-forest-200/60',
        forest: 'bg-forest-600 text-ivory',
        gold: 'bg-gold-light/85 text-forest-900 border border-gold/50',
        terracotta: 'bg-terracotta-light/70 text-terracotta-dark border border-terracotta/30',
        outline: 'border border-forest-200 text-forest-700 bg-white',
        success: 'bg-emerald-100 text-emerald-900 border border-emerald-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export function Dialog({ open, onClose, title, description, children }: DialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-emeraldDeep/45 backdrop-blur-sm"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-lg rounded-3xl border border-forest-100 bg-ivory p-6 shadow-elevated"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h3 className="font-editorial text-2xl font-semibold text-forest-800">{title}</h3>
                {description && <p className="text-sm text-charcoal/70 mt-1">{description}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="rounded-xl p-2 text-charcoal/60 hover:bg-sage/70 hover:text-forest-800 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function LoadingState({ message = 'Loading workspace...' }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="h-10 w-10 rounded-full border-4 border-sage border-t-forest-600 animate-spin" />
      <p className="text-sm font-medium text-forest-800/80">{message}</p>
    </div>
  );
}

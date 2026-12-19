import React from 'react';
import { cn } from '@/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = 'text', ...props }, ref) => (
  <input
    type={type}
    ref={ref}
    className={cn(
      'flex h-11 w-full rounded-xl border border-forest-200/80 bg-white px-3.5 py-2 text-sm text-charcoal placeholder:text-charcoal/40 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/35 focus-visible:border-forest-600 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'flex min-h-[96px] w-full rounded-xl border border-forest-200/80 bg-white px-3.5 py-2.5 text-sm text-charcoal placeholder:text-charcoal/40 shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/35 focus-visible:border-forest-600 disabled:cursor-not-allowed disabled:opacity-50',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn('text-sm font-semibold text-forest-800 leading-none', className)}
    {...props}
  />
));
Label.displayName = 'Label';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'flex h-11 w-full rounded-xl border border-forest-200/80 bg-white px-3.5 py-2 text-sm text-charcoal shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600/35 focus-visible:border-forest-600',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-55 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default: 'bg-forest-600 text-ivory shadow-soft hover:bg-forest-800',
        gold: 'bg-gold text-emeraldDeep shadow-goldGlow hover:bg-[#c89d4e]',
        terracotta: 'bg-terracotta text-white shadow-soft hover:bg-terracotta-dark',
        outline:
          'border border-forest-200 bg-white/80 text-forest-800 hover:bg-sage/50 hover:border-forest-400',
        ghost: 'text-forest-800 hover:bg-sage/55',
        subtle: 'bg-sage/75 text-forest-800 hover:bg-sage',
        danger: 'bg-red-600 text-white hover:bg-red-700',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-8.5 px-3 py-1.5 text-xs rounded-lg',
        lg: 'h-12 px-6 py-3 text-base rounded-2xl',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = 'Button';

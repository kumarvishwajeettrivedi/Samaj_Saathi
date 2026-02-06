import { ButtonHTMLAttributes, forwardRef } from 'react';
import { cn } from '@/lib/utils/cn';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'icon';
  size?: 'sm' | 'md' | 'lg';
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-all',
          'focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-black',
          'disabled:opacity-50 disabled:pointer-events-none',
          'tap-target',
          {
            'bg-primary-500 text-white hover:bg-primary-600 active:bg-primary-700':
              variant === 'primary',
            'bg-white/10 text-white hover:bg-white/20 active:bg-white/30':
              variant === 'secondary',
            'bg-transparent text-white hover:bg-white/10 active:bg-white/20':
              variant === 'ghost',
            'bg-transparent text-white hover:bg-white/10 active:bg-white/20 rounded-full':
              variant === 'icon',
            'px-3 py-1.5 text-sm': size === 'sm',
            'px-4 py-2 text-base': size === 'md',
            'px-6 py-3 text-lg': size === 'lg',
            'p-2': variant === 'icon',
          },
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';

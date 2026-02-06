import { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'primary' | 'secondary';
}

export const Badge = ({ className, variant = 'default', children, ...props }: BadgeProps) => {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-1 rounded-md text-xs font-medium',
        {
          'bg-white/20 text-white': variant === 'default',
          'bg-primary-500/20 text-primary-300': variant === 'primary',
          'bg-gray-700 text-gray-300': variant === 'secondary',
        },
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

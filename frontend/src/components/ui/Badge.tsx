import { ReactNode } from 'react';
import { clsx } from 'clsx';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'error'
  | 'info'
  | 'purple'
  | 'demo'
  | 'live';

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default:  'bg-slate-50 text-slate-700 border-slate-200',
  success:  'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning:  'bg-amber-50 text-amber-700 border-amber-200',
  error:    'bg-red-50 text-red-700 border-red-200',
  info:     'bg-blue-50 text-blue-700 border-blue-200',
  purple:   'bg-purple-50 text-purple-700 border-purple-200',
  demo:     'bg-amber-50 text-amber-700 border-amber-200',
  live:     'bg-emerald-50 text-emerald-700 border-emerald-200',
};

const dotStyles: Record<BadgeVariant, string> = {
  default:  'bg-slate-400',
  success:  'bg-emerald-500',
  warning:  'bg-amber-500',
  error:    'bg-red-500',
  info:     'bg-blue-500',
  purple:   'bg-purple-500',
  demo:     'bg-amber-500',
  live:     'bg-emerald-500',
};

export function Badge({ variant = 'default', children, className, dot }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold border',
        variantStyles[variant],
        className
      )}
    >
      {dot && (
        <span className={clsx('w-1.5 h-1.5 rounded-full flex-shrink-0', dotStyles[variant])} />
      )}
      {children}
    </span>
  );
}

// Convenience exports
export const DemoBadge = () => (
  <Badge variant="demo">DEMO</Badge>
);

export const LiveBadge = () => (
  <Badge variant="live" dot>Live</Badge>
);


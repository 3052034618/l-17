import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  color?: 'emerald' | 'rose' | 'amber' | 'sky' | 'violet' | 'slate';
  subtitle?: string;
  trend?: {
    value: string;
    positive?: boolean;
  };
}

const colorMap = {
  emerald: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-600',
    iconBg: 'bg-emerald-100',
    border: 'border-emerald-100',
  },
  rose: {
    bg: 'bg-rose-50',
    text: 'text-rose-600',
    iconBg: 'bg-rose-100',
    border: 'border-rose-100',
  },
  amber: {
    bg: 'bg-amber-50',
    text: 'text-amber-600',
    iconBg: 'bg-amber-100',
    border: 'border-amber-100',
  },
  sky: {
    bg: 'bg-sky-50',
    text: 'text-sky-600',
    iconBg: 'bg-sky-100',
    border: 'border-sky-100',
  },
  violet: {
    bg: 'bg-violet-50',
    text: 'text-violet-600',
    iconBg: 'bg-violet-100',
    border: 'border-violet-100',
  },
  slate: {
    bg: 'bg-slate-50',
    text: 'text-slate-600',
    iconBg: 'bg-slate-100',
    border: 'border-slate-100',
  },
};

export function StatCard({
  title,
  value,
  icon: Icon,
  color = 'sky',
  subtitle,
  trend,
}: StatCardProps) {
  const colors = colorMap[color];

  return (
    <div
      className={cn(
        'bg-white rounded-xl border p-5 shadow-sm hover:shadow-md transition-shadow duration-200',
        colors.border,
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-slate-500 font-medium">{title}</p>
          <p className={cn('text-2xl font-bold mt-2', colors.text)}>{value}</p>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
          {trend && (
            <p
              className={cn(
                'text-xs mt-2 font-medium',
                trend.positive ? 'text-emerald-500' : 'text-rose-500',
              )}
            >
              {trend.value}
            </p>
          )}
        </div>
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center',
            colors.iconBg,
          )}
        >
          <Icon className={cn('w-6 h-6', colors.text)} />
        </div>
      </div>
    </div>
  );
}

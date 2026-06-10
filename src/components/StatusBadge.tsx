import { cn } from '@/lib/utils';
import type { MatchType, HandleStatus } from '@/types';

interface StatusBadgeProps {
  type: 'match' | 'handle';
  status: MatchType | HandleStatus;
  size?: 'sm' | 'md';
}

const matchTypeConfig: Record<MatchType, { label: string; className: string }> = {
  consistent: {
    label: '账实一致',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  missing: {
    label: '有账无物',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  excess: {
    label: '有物无账',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  location_changed: {
    label: '位置变更',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  person_mismatch: {
    label: '责任人不一致',
    className: 'bg-violet-50 text-violet-700 border-violet-200',
  },
  multiple_mismatch: {
    label: '多重差异',
    className: 'bg-orange-50 text-orange-700 border-orange-200',
  },
};

const handleStatusConfig: Record<HandleStatus, { label: string; className: string }> = {
  pending: {
    label: '待处理',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
  confirmed: {
    label: '已确认',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  verifying: {
    label: '核实中',
    className: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  scrapped: {
    label: '已报废',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  recorded: {
    label: '已入账',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  transferred: {
    label: '已调拨',
    className: 'bg-violet-50 text-violet-700 border-violet-200',
  },
};

export function StatusBadge({ type, status, size = 'md' }: StatusBadgeProps) {
  const config = type === 'match' ? matchTypeConfig[status as MatchType] : handleStatusConfig[status as HandleStatus];

  return (
    <span
      className={cn(
        'inline-flex items-center border rounded-full font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.className,
      )}
    >
      {config.label}
    </span>
  );
}

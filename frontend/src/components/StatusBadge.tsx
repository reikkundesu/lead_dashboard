import type { LeadStatusName } from '../types/lead';

const STATUS_CLASSES: Record<LeadStatusName, string> = {
  New: 'bg-sky-50 text-sky-700 ring-sky-200',
  Contacted: 'bg-violet-50 text-violet-700 ring-violet-200',
  Qualified: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  'Follow-Up': 'bg-amber-50 text-amber-800 ring-amber-200',
  Lost: 'bg-rose-50 text-rose-700 ring-rose-200',
};

type Props = {
  status: string;
};

export function StatusBadge({ status }: Props) {
  const className = STATUS_CLASSES[status as LeadStatusName] ?? 'bg-slate-50 text-slate-700 ring-slate-200';

  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${className}`}>
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

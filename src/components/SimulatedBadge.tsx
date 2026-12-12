import React from 'react';

export function SimulatedBadge({
  isSimulated,
  label = 'SIMULATED SAMPLE DATA',
}: {
  isSimulated?: boolean;
  label?: string;
}) {
  if (!isSimulated) return null;
  return (
    <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
      {label}
    </span>
  );
}

export function StageBadge({ stage }: { stage: string }) {
  const styles: Record<string, string> = {
    suggested: 'bg-slate-100 text-slate-700 border-slate-200',
    under_discussion: 'bg-sky-50 text-sky-700 border-sky-200',
    approved: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
    done: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  };
  const labels: Record<string, string> = {
    suggested: 'Suggested',
    under_discussion: 'Under Discussion',
    approved: 'Approved',
    in_progress: 'In Progress',
    done: 'Done',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[stage] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {labels[stage] ?? stage}
    </span>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const styles: Record<string, string> = {
    pending: 'bg-amber-50 text-amber-800 border-amber-200',
    submitted: 'bg-slate-100 text-slate-700 border-slate-200',
    under_review: 'bg-sky-50 text-sky-700 border-sky-200',
    approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    rejected: 'bg-rose-50 text-rose-700 border-rose-200',
    in_progress: 'bg-amber-50 text-amber-800 border-amber-200',
    completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    scheduled: 'bg-sky-50 text-sky-700 border-sky-200',
    upcoming: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    forming: 'bg-violet-50 text-violet-700 border-violet-200',
    paused: 'bg-slate-100 text-slate-600 border-slate-200',
    needs_cover: 'bg-rose-50 text-rose-700 border-rose-200',
    open: 'bg-amber-50 text-amber-800 border-amber-200',
    cancelled: 'bg-slate-100 text-slate-500 border-slate-200',
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${
        styles[normalized] ?? 'bg-slate-100 text-slate-700 border-slate-200'
      }`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
}

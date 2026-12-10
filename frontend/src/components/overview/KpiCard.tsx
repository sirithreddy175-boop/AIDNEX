import React from 'react';
import type { KpiMetric } from '../../types/dashboard';

interface KpiCardProps {
  metric: KpiMetric;
  icon: React.ReactNode;
}

const ACCENT_STYLES: Record<NonNullable<KpiMetric['accent']>, string> = {
  red: 'border-l-4 border-l-red-600',
  navy: 'border-l-4 border-l-blue-900',
  amber: 'border-l-4 border-l-amber-500',
  emerald: 'border-l-4 border-l-emerald-600',
};

export const KpiCard: React.FC<KpiCardProps> = ({ metric, icon }) => {
  const accentClass = ACCENT_STYLES[metric.accent ?? 'navy'];

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-2xs transition-shadow hover:shadow-sm ${accentClass}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {metric.label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            {metric.value}
          </p>
        </div>
        <div className="rounded-lg bg-slate-100 p-2.5 text-blue-900">{icon}</div>
      </div>
      <p className="mt-2 text-xs text-slate-500">{metric.subtext}</p>
    </div>
  );
};

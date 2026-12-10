import React from 'react';
import { MapPin, Layers } from 'lucide-react';

export const RegionalMapPlaceholder: React.FC = () => {
  return (
    <div className="flex flex-col rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-blue-900" />
          <h2 className="text-sm font-semibold text-slate-900">
            Regional Operations Map
          </h2>
        </div>
        <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-[11px] font-medium text-slate-600">
          <Layers className="h-3 w-3" />
          Map Integration Pending
        </span>
      </div>

      <div className="relative flex min-h-[280px] flex-1 flex-col items-center justify-center bg-slate-50 p-6 text-center">
        {/* Subtle grid pattern */}
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'radial-gradient(#cbd5e1 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        />
        <div className="relative z-10 max-w-sm rounded-xl border border-slate-200 bg-white/95 p-5 shadow-xs">
          <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-blue-900/10 text-blue-900">
            <MapPin className="h-5 w-5" />
          </div>
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            Google Maps Platform Placeholder
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-slate-500">
            Interactive flood zones, supply depots, and live convoy routes will
            render here in a later stage.
          </p>
        </div>
      </div>
    </div>
  );
};

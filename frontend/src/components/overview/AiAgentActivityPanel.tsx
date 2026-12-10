import React from 'react';
import { Bot } from 'lucide-react';
import { SIMULATED_AGENT_ACTIVITY } from '../../data/simulatedData';

const STATUS_DOT: Record<string, string> = {
  Completed: 'bg-emerald-500',
  'In Progress': 'bg-blue-600',
  Standby: 'bg-slate-400',
};

export const AiAgentActivityPanel: React.FC = () => {
  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div className="flex items-center gap-2">
          <Bot className="h-4 w-4 text-blue-900" />
          <h2 className="text-sm font-semibold text-slate-900">
            AI Agent Activity
          </h2>
        </div>
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-blue-800">
          Simulated
        </span>
      </div>

      <div className="divide-y divide-slate-100">
        {SIMULATED_AGENT_ACTIVITY.map((item) => (
          <div key={item.id} className="px-5 py-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    STATUS_DOT[item.status] ?? 'bg-slate-400'
                  }`}
                />
                <span className="text-xs font-semibold text-slate-900">
                  {item.agentName}
                </span>
                <span className="text-[11px] text-slate-400">· {item.role}</span>
              </div>
              <span className="text-[11px] text-slate-400">{item.timestamp}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {item.action}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

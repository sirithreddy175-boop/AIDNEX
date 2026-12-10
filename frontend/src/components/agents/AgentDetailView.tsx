import React from 'react';
import {
  ArrowLeft,
  Bot,
  Play,
  Check,
  X,
  ShieldCheck,
  GitBranch,
} from 'lucide-react';
import type {
  AgentActivityEntry,
  AgentDefinition,
  AgentRecommendation,
  AgentRuntimeState,
  ApprovalState,
} from '../../types/agents';

interface AgentDetailViewProps {
  agent: AgentDefinition;
  runtime: AgentRuntimeState;
  activities: AgentActivityEntry[];
  recommendations: AgentRecommendation[];
  onBack: () => void;
  onRunAgent: (agentId: AgentDefinition['id']) => void;
  onApprovalChange: (recId: string, state: ApprovalState) => void;
}

export const AgentDetailView: React.FC<AgentDetailViewProps> = ({
  agent,
  runtime,
  activities,
  recommendations,
  onBack,
  onRunAgent,
  onApprovalChange,
}) => {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to AI Command Center
        </button>

        <button
          type="button"
          onClick={() => onRunAgent(agent.id)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
        >
          <Play className="h-3.5 w-3.5" />
          Run Agent Analysis
        </button>
      </div>

      {/* Agent Overview Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-900 text-white">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{agent.name}</h2>
              <p className="text-xs text-slate-500">{agent.description}</p>
            </div>
          </div>

          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-800">
            Status: {runtime.status}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Purpose
            </h3>
            <p className="mt-1 text-sm text-slate-700">{agent.purpose}</p>

            <h3 className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Responsibilities
            </h3>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-700">
              {agent.responsibilities.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 p-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Input Data
              </h3>
              <ul className="mt-1 space-y-1 font-mono text-xs text-slate-700">
                {agent.inputDataSpec.map((inp) => (
                  <li key={inp}>{inp}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg bg-slate-50 p-3.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Output Format
              </h3>
              <p className="mt-1 font-mono text-xs text-blue-900">
                {agent.outputFormatSpec}
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-600">
              <GitBranch className="h-4 w-4 text-blue-900" />
              <span>
                Dependencies:{' '}
                {agent.dependsOn.length === 0
                  ? 'None (Entry Agent)'
                  : agent.dependsOn.join(', ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations & Human Approval */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldCheck className="h-4 w-4 text-blue-900" />
          <h3 className="text-sm font-semibold text-slate-900">
            Latest Recommendations (Human-in-the-Loop)
          </h3>
        </div>

        {recommendations.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            Run this agent to generate simulated recommendations.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {recommendations.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {rec.title}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">
                      {rec.actionType}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        rec.approvalState === 'Approved'
                          ? 'bg-emerald-50 text-emerald-700'
                          : rec.approvalState === 'Rejected'
                          ? 'bg-red-50 text-red-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {rec.approvalState}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{rec.summary}</p>
                </div>

                {rec.requiresHumanApproval &&
                  rec.approvalState === 'Pending Approval' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onApprovalChange(rec.id, 'Approved')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => onApprovalChange(rec.id, 'Rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Activity History */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h3 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
          Agent Activity History
        </h3>
        {activities.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No activity recorded for this agent yet.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {activities.map((act) => (
              <div key={act.id} className="py-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    {act.assignedTask}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {act.startTime} – {act.completionTime} · {act.status}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">{act.outputSummary}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

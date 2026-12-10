import React, { useMemo, useState } from 'react';
import {
  Bot,
  Play,
  CheckCircle2,
  Clock,
  Activity,
  ArrowRight,
  ShieldAlert,
  Check,
  X,
  Eye,
} from 'lucide-react';
import {
  AGENT_DEFINITIONS,
  WORKFLOW_ORDER,
} from '../../agents/agentDefinitions';
import {
  runAgentWithBackend,
  runWorkflowWithBackend,
} from '../../agents/coordinationEngine';
import type {
  AgentActivityEntry,
  AgentId,
  AgentRecommendation,
  AgentRuntimeState,
  ApprovalState,
  CoordinationInput,
} from '../../types/agents';
import { AgentDetailView } from './AgentDetailView';

interface AgentSwarmViewProps {
  coordinationInput: CoordinationInput;
}

const STATUS_BADGE: Record<string, string> = {
  Idle: 'bg-slate-100 text-slate-700',
  Processing: 'bg-blue-50 text-blue-800',
  Completed: 'bg-emerald-50 text-emerald-700',
  Failed: 'bg-red-50 text-red-700',
  'Awaiting Approval': 'bg-amber-50 text-amber-800',
};

export const AgentSwarmView: React.FC<AgentSwarmViewProps> = ({
  coordinationInput,
}) => {
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId | null>(null);

  const [runtimeMap, setRuntimeMap] = useState<
    Record<AgentId, AgentRuntimeState>
  >(() => {
    const initial = {} as Record<AgentId, AgentRuntimeState>;
    AGENT_DEFINITIONS.forEach((def) => {
      initial[def.id] = {
        status: 'Idle',
        assignedTasks: 0,
        lastActivity: 'Not run yet',
        latestOutput: 'Awaiting coordination run.',
      };
    });
    return initial;
  });

  const [activities, setActivities] = useState<AgentActivityEntry[]>([]);
  const [recommendations, setRecommendations] = useState<
    AgentRecommendation[]
  >([]);

  const handleRunSingleAgent = async (agentId: AgentId) => {
    setRuntimeMap((prev) => ({
      ...prev,
      [agentId]: {
        ...prev[agentId],
        status: 'Processing',
        errorMessage: undefined,
      },
    }));

    const result = await runAgentWithBackend(agentId, coordinationInput);
    setRuntimeMap((prev) => ({
      ...prev,
      [agentId]: {
        status: result.activity.status,
        assignedTasks: prev[agentId].assignedTasks + 1,
        lastActivity: result.activity.completionTime,
        latestOutput: result.activity.outputSummary,
        durationMs: result.activity.durationMs,
        isFallback: result.activity.isFallback,
        errorMessage: result.activity.errorMessage,
      },
    }));
    setActivities((prev) => [result.activity, ...prev]);
    setRecommendations((prev) => [...result.recommendations, ...prev]);
  };

  const handleRunFullWorkflow = async () => {
    setRuntimeMap((prev) => {
      const processing = { ...prev };
      WORKFLOW_ORDER.forEach((id) => {
        processing[id] = { ...processing[id], status: 'Processing', errorMessage: undefined };
      });
      return processing;
    });

    const results = await runWorkflowWithBackend(coordinationInput);
    const newActivities: AgentActivityEntry[] = [];
    const newRecs: AgentRecommendation[] = [];

    setRuntimeMap((prev) => {
      const nextRuntime = { ...prev };
      results.forEach((result) => {
        const agentId = result.activity.agentId;
        nextRuntime[agentId] = {
          status: result.activity.status,
          assignedTasks: nextRuntime[agentId].assignedTasks + 1,
          lastActivity: result.activity.completionTime,
          latestOutput: result.activity.outputSummary,
          durationMs: result.activity.durationMs,
          isFallback: result.activity.isFallback,
          errorMessage: result.activity.errorMessage,
        };
        newActivities.unshift(result.activity);
        newRecs.unshift(...result.recommendations);
      });
      return nextRuntime;
    });

    setActivities((prev) => [...newActivities, ...prev]);
    setRecommendations((prev) => [...newRecs, ...prev]);
  };

  const handleApprovalChange = (recId: string, state: ApprovalState) => {
    setRecommendations((prev) =>
      prev.map((r) => (r.id === recId ? { ...r, approvalState: state } : r))
    );
  };

  const stats = useMemo(() => {
    const totalAgents = AGENT_DEFINITIONS.length;
    const activeAgents = Object.values(runtimeMap).filter(
      (r) => r.status !== 'Idle'
    ).length;
    const completedAnalyses = activities.filter(
      (a) => a.status === 'Completed'
    ).length;
    const pendingTasks = recommendations.filter(
      (r) => r.requiresHumanApproval && r.approvalState === 'Pending Approval'
    ).length;
    return { totalAgents, activeAgents, completedAnalyses, pendingTasks };
  }, [runtimeMap, activities, recommendations]);

  const pendingApprovals = useMemo(
    () =>
      recommendations.filter(
        (r) => r.requiresHumanApproval && r.approvalState === 'Pending Approval'
      ),
    [recommendations]
  );

  if (selectedAgentId) {
    const agent = AGENT_DEFINITIONS.find((a) => a.id === selectedAgentId)!;
    return (
      <AgentDetailView
        agent={agent}
        runtime={runtimeMap[selectedAgentId]}
        activities={activities.filter((a) => a.agentId === selectedAgentId)}
        recommendations={recommendations.filter(
          (r) => r.agentId === selectedAgentId
        )}
        onBack={() => setSelectedAgentId(null)}
        onRunAgent={handleRunSingleAgent}
        onApprovalChange={handleApprovalChange}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* AI Command Center KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 border-l-4 border-l-blue-900 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total AI Agents
            </span>
            <Bot className="h-4 w-4 text-blue-900" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.totalAgents}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-indigo-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Active Agents
            </span>
            <Activity className="h-4 w-4 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.activeAgents}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-600 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Completed Analyses
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.completedAnalyses}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 border-l-4 border-l-amber-500 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending Approvals
            </span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {stats.pendingTasks}
          </p>
        </div>
      </div>

      {/* Coordination Workflow Pipeline */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              Agent Coordination Workflow (Simulated)
            </h2>
            <p className="text-xs text-slate-500">
              Sequential dependency pipeline from Incident Data to Command
              Intelligence Summary.
            </p>
          </div>
          <button
            type="button"
            onClick={handleRunFullWorkflow}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-900 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
          >
            <Play className="h-3.5 w-3.5" />
            Run Full Coordination Workflow
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {WORKFLOW_ORDER.map((id, idx) => {
            const def = AGENT_DEFINITIONS.find((a) => a.id === id)!;
            const rt = runtimeMap[id];
            return (
              <React.Fragment key={id}>
                <button
                  type="button"
                  onClick={() => setSelectedAgentId(id)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left hover:border-blue-800 hover:bg-white"
                >
                  <div className="text-xs font-semibold text-slate-900">
                    {def.name.replace(' Agent', '')}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500">
                    {rt.status}
                  </div>
                </button>
                {idx < WORKFLOW_ORDER.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 text-slate-400" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Six Specialized Agents Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {AGENT_DEFINITIONS.map((agent) => {
          const rt = runtimeMap[agent.id];
          return (
            <div
              key={agent.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-900/10 text-blue-900">
                      <Bot className="h-4 w-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {agent.name}
                    </h3>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      STATUS_BADGE[rt.status] ?? 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {rt.status}
                  </span>
                </div>

                <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                  {agent.description}
                </p>

                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Tasks: {rt.assignedTasks}</span>
                  <span>
                    {rt.durationMs !== undefined ? `${rt.durationMs}ms · ` : ''}
                    {rt.lastActivity}
                  </span>
                </div>
                {rt.errorMessage && (
                  <p className="mt-1.5 text-[11px] text-amber-700">
                    {rt.errorMessage}
                  </p>
                )}
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => handleRunSingleAgent(agent.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Play className="h-3.5 w-3.5" />
                  Run
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedAgentId(agent.id)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Human Approval Queue */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <ShieldAlert className="h-4 w-4 text-red-600" />
          <h2 className="text-sm font-semibold text-slate-900">
            Human Approval Queue
          </h2>
        </div>

        {pendingApprovals.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No pending human approvals. Run the coordination workflow to
            generate recommendations.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {pendingApprovals.map((rec) => (
              <div
                key={rec.id}
                className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-slate-900">
                      {rec.title}
                    </span>
                    <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                      {rec.actionType}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{rec.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApprovalChange(rec.id, 'Approved')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApprovalChange(rec.id, 'Rejected')}
                    className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Agent Activities */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-2xs">
        <h2 className="border-b border-slate-100 pb-3 text-sm font-semibold text-slate-900">
          Recent Agent Activities
        </h2>
        {activities.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500">
            No agent activity yet. Click &ldquo;Run Full Coordination Workflow&rdquo;
            above to start.
          </p>
        ) : (
          <div className="mt-3 divide-y divide-slate-100">
            {activities.slice(0, 12).map((act) => (
              <div key={act.id} className="py-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-blue-900">
                      {act.agentName}
                    </span>
                    <span className="text-slate-500">· {act.assignedTask}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        STATUS_BADGE[act.status] ?? 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {act.status}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {act.startTime}
                    </span>
                  </div>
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

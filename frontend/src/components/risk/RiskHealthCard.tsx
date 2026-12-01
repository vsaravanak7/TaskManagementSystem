import React from 'react';
import { ShieldCheck, AlertTriangle, ShieldAlert, Sparkles, CheckCircle2, Flame, Clock } from 'lucide-react';
import { ProjectHealth } from '../../types';

interface RiskHealthCardProps {
  health: ProjectHealth | null;
  isLoading: boolean;
}

export const RiskHealthCard: React.FC<RiskHealthCardProps> = ({ health, isLoading }) => {
  if (isLoading) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        Analyzing schedule slippage, critical path velocity, and overdue risks...
      </div>
    );
  }

  if (!health) return null;

  const isLow = health.risk_level === 'LOW';
  const isMed = health.risk_level === 'MEDIUM';

  return (
    <div className="space-y-6">
      {/* Top Gauge Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Health Score Gauge */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex items-center gap-6">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
              <path
                className="text-slate-800"
                strokeWidth="3.5"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
              <path
                className={`${isLow ? 'text-emerald-400' : isMed ? 'text-amber-400' : 'text-rose-400'}`}
                strokeDasharray={`${health.health_score}, 100`}
                strokeWidth="3.5"
                strokeLinecap="round"
                stroke="currentColor"
                fill="none"
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-2xl font-bold text-white font-mono">{health.health_score}</span>
              <span className="text-[10px] block text-slate-400 uppercase">Health</span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                  isLow
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : isMed
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                    : 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                }`}
              >
                {health.risk_level} RISK
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-2">
              Composite index based on schedule slippage, critical path blockers, and overdue velocity.
            </p>
          </div>
        </div>

        {/* Task State Counters */}
        <div className="col-span-2 p-6 rounded-2xl bg-slate-900 border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <p className="text-xs text-slate-400 font-medium">Completed</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold text-emerald-400 font-mono">{health.completed_tasks}</span>
              <span className="text-xs text-slate-500 font-mono">/ {health.total_tasks}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <p className="text-xs text-slate-400 font-medium">Critical Path Lag</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Flame className={`w-5 h-5 ${health.critical_tasks_blocked > 0 ? 'text-rose-400' : 'text-slate-500'}`} />
              <span className={`text-xl font-bold font-mono ${health.critical_tasks_blocked > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                {health.critical_tasks_blocked} Blocked
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <p className="text-xs text-slate-400 font-medium">Overdue Tasks</p>
            <div className="flex items-center gap-1.5 mt-1">
              <Clock className={`w-5 h-5 ${health.overdue_tasks > 0 ? 'text-amber-400' : 'text-slate-500'}`} />
              <span className={`text-xl font-bold font-mono ${health.overdue_tasks > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                {health.overdue_tasks} Overdue
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-700/50">
            <p className="text-xs text-slate-400 font-medium">Avg Progress</p>
            <div className="flex items-baseline gap-1 mt-1">
              <span className="text-2xl font-bold text-cyan-400 font-mono">{health.avg_progress}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Risk Factors and Mitigation Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Identified Risk Factors */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <ShieldAlert className="w-4 h-4 text-rose-400" />
            <span>Identified Risk Indicators</span>
          </div>

          <div className="space-y-2.5">
            {health.risk_factors.map((factor, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-800/50 border border-slate-700/60 flex items-start gap-2.5 text-xs text-slate-300"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>{factor}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Actionable AI Mitigation Recommendations */}
        <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-white">
            <Sparkles className="w-4 h-4 text-brand-400" />
            <span>Recommended Recovery Actions</span>
          </div>

          <div className="space-y-2.5">
            {health.recommendations.map((rec, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-brand-500/5 border border-brand-500/20 flex items-start gap-2.5 text-xs text-slate-200"
              >
                <CheckCircle2 className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

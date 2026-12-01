import React from 'react';
import { Flame, Clock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { ProjectSchedule, ScheduledTask } from '../../types';

interface GanttChartProps {
  schedule: ProjectSchedule | null;
  isLoading: boolean;
}

export const GanttChart: React.FC<GanttChartProps> = ({ schedule, isLoading }) => {
  if (isLoading) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        Calculating CPM Earliest/Latest passes & topological schedule...
      </div>
    );
  }

  if (!schedule || schedule.tasks.length === 0) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        No schedule data available. Add tasks to visualize the Critical Path Gantt chart.
      </div>
    );
  }

  const totalDays = Math.max(1, Math.ceil(schedule.project_duration_days));
  const criticalTasksCount = schedule.tasks.filter((t) => t.is_critical).length;

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Critical Path Duration</p>
            <p className="text-xl font-bold text-white font-mono mt-0.5">{schedule.project_duration_days} Days</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Critical Tasks (Slack = 0)</p>
            <p className="text-xl font-bold text-rose-400 font-mono mt-0.5">{criticalTasksCount} Tasks</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <Flame className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Non-Critical (With Buffer)</p>
            <p className="text-xl font-bold text-emerald-400 font-mono mt-0.5">{schedule.tasks.length - criticalTasksCount} Tasks</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400 font-medium">Algorithm Engine</p>
            <p className="text-sm font-bold text-brand-400 mt-0.5">Topological CPM</p>
          </div>
          <div className="w-9 h-9 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Gantt Timeline Container */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-4 text-xs">
            <span className="font-semibold text-white">Legend:</span>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-rose-500 inline-block shadow-sm shadow-rose-500/50" />
              <span className="text-slate-300">Critical Path Task (Float = 0)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-cyan-500 inline-block" />
              <span className="text-slate-300">Standard Task</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded border border-dashed border-slate-500 inline-block" />
              <span className="text-slate-400">Available Float / Slack Window</span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[750px]">
            {/* Timeline Header Days */}
            <div className="grid grid-cols-12 border-b border-slate-800 text-[11px] font-mono text-slate-400 py-2.5 px-4 bg-slate-950/40">
              <div className="col-span-4 font-sans font-semibold text-slate-300">Task Name & Details</div>
              <div className="col-span-8 grid grid-cols-10 gap-1 text-center">
                {Array.from({ length: 10 }).map((_, i) => {
                  const dayMark = Math.round((totalDays / 10) * (i + 1));
                  return (
                    <span key={i} className="text-slate-500">
                      D{dayMark}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Task Rows */}
            <div className="divide-y divide-slate-800/60">
              {schedule.tasks.map((task: ScheduledTask) => {
                const startPercent = (task.earliest_start / totalDays) * 100;
                const durationPercent = (task.expected_duration / totalDays) * 100;
                const floatPercent = (task.float_time / totalDays) * 100;

                return (
                  <div key={task.id} className="grid grid-cols-12 items-center py-3.5 px-4 hover:bg-slate-800/30 transition-colors">
                    {/* Left Details */}
                    <div className="col-span-4 pr-4">
                      <div className="flex items-center gap-2">
                        {task.is_critical && (
                          <Flame className="w-4 h-4 text-rose-400 shrink-0" />
                        )}
                        <span className={`text-sm font-medium truncate ${task.is_critical ? 'text-rose-200 font-semibold' : 'text-slate-200'}`}>
                          {task.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px] font-mono text-slate-400">
                        <span>Duration: {task.expected_duration}d</span>
                        <span>•</span>
                        <span>ES: D{task.earliest_start}</span>
                        <span>•</span>
                        <span>EF: D{task.earliest_finish}</span>
                        {task.float_time > 0 && (
                          <>
                            <span>•</span>
                            <span className="text-emerald-400">Float: {task.float_time}d</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Right Timeline Bar */}
                    <div className="col-span-8 relative h-7 bg-slate-950/60 rounded-lg p-1 border border-slate-800/50">
                      {/* Float / Slack Window */}
                      {task.float_time > 0 && (
                        <div
                          className="absolute top-1 bottom-1 border border-dashed border-slate-600 bg-slate-800/30 rounded"
                          style={{
                            left: `${startPercent}%`,
                            width: `${Math.min(100 - startPercent, durationPercent + floatPercent)}%`,
                          }}
                          title={`Latest finish: Day ${task.latest_finish} (Slack: ${task.float_time} days)`}
                        />
                      )}

                      {/* Main Task Bar */}
                      <div
                        className={`absolute top-1 bottom-1 rounded transition-all flex items-center justify-between px-2 text-[10px] font-bold text-white shadow-sm ${
                          task.is_critical
                            ? 'bg-gradient-to-r from-rose-500 to-amber-500 shadow-rose-500/20'
                            : 'bg-gradient-to-r from-cyan-600 to-teal-500'
                        }`}
                        style={{
                          left: `${startPercent}%`,
                          width: `${Math.max(4, durationPercent)}%`,
                        }}
                      >
                        <span className="truncate">{task.expected_duration}d</span>
                        {task.is_critical && (
                          <span className="hidden sm:inline text-[9px] uppercase tracking-wider bg-black/30 px-1 py-0.2 rounded">
                            Critical
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

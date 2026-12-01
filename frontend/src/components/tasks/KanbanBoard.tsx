import React from 'react';
import { Flame, Clock, UserPlus, CheckCircle2, AlertOctagon, ArrowRight, ArrowLeft } from 'lucide-react';
import { Task } from '../../types';

interface KanbanBoardProps {
  tasks: Task[];
  onOpenAssignModal: (task: Task) => void;
  onUpdateStatus: (taskId: number, newStatus: string) => void;
  onUpdateProgress: (taskId: number, progress: number) => void;
}

const COLUMNS = [
  { id: 'TODO', label: 'To Do', color: 'border-slate-700 bg-slate-900/40 text-slate-400' },
  { id: 'IN_PROGRESS', label: 'In Progress', color: 'border-cyan-500/30 bg-cyan-500/5 text-cyan-400' },
  { id: 'BLOCKED', label: 'Blocked / At Risk', color: 'border-rose-500/30 bg-rose-500/5 text-rose-400' },
  { id: 'COMPLETED', label: 'Completed', color: 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400' },
];

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
  tasks,
  onOpenAssignModal,
  onUpdateStatus,
  onUpdateProgress,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-5 items-start">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => t.status === col.id);

        return (
          <div key={col.id} className="flex flex-col gap-3">
            {/* Column Header */}
            <div className={`p-3 rounded-xl border flex items-center justify-between font-semibold text-xs ${col.color}`}>
              <div className="flex items-center gap-2">
                <span>{col.label}</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-slate-800/80 text-white font-mono text-[11px]">
                {colTasks.length}
              </span>
            </div>

            {/* Task Cards */}
            <div className="space-y-3 min-h-[400px]">
              {colTasks.length === 0 ? (
                <div className="h-32 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-xs text-slate-600">
                  No tasks
                </div>
              ) : (
                colTasks.map((task) => (
                  <div
                    key={task.id}
                    className={`p-4 rounded-xl bg-slate-900 border transition-all space-y-3 relative group ${
                      task.is_critical
                        ? 'border-rose-500/40 shadow-md shadow-rose-500/5'
                        : 'border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {/* Top Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {task.is_critical && (
                          <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-400 border border-rose-500/20 uppercase tracking-wider">
                            <Flame className="w-3 h-3" />
                            <span>Critical</span>
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-800 text-slate-300 border border-slate-700">
                          {task.required_skill_name || 'General'}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>{task.expected_duration}d</span>
                      </span>
                    </div>

                    {/* Title & Desc */}
                    <div>
                      <h4 className="font-semibold text-sm text-slate-100 leading-snug">{task.title}</h4>
                      {task.description && (
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">{task.description}</p>
                      )}
                    </div>

                    {/* Progress Slider */}
                    <div>
                      <div className="flex justify-between items-center text-[11px] text-slate-400 mb-1">
                        <span>Progress</span>
                        <span className="font-mono text-slate-200">{task.progress_percentage}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={task.progress_percentage}
                        onChange={(e) => onUpdateProgress(task.id, parseFloat(e.target.value))}
                        className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-400"
                      />
                    </div>

                    {/* Assignee Footer */}
                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                      {task.assignment ? (
                        <div
                          onClick={() => onOpenAssignModal(task)}
                          className="flex items-center gap-2 cursor-pointer group/assignee"
                        >
                          <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-[10px] text-white">
                            {task.assignment.user_name.split(' ').map(n => n[0]).join('')}
                          </div>
                          <span className="text-xs text-slate-300 group-hover/assignee:text-brand-400 transition-colors truncate max-w-[100px]">
                            {task.assignment.user_name}
                          </span>
                        </div>
                      ) : (
                        <button
                          onClick={() => onOpenAssignModal(task)}
                          className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 font-medium py-1 px-2 rounded-lg bg-violet-500/10 hover:bg-violet-500/20 transition-colors"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Smart Assign</span>
                        </button>
                      )}

                      {/* Quick Status Shift buttons */}
                      <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
                        {task.status !== 'TODO' && (
                          <button
                            onClick={() => onUpdateStatus(task.id, 'TODO')}
                            title="Move to To Do"
                            className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
                          >
                            <ArrowLeft className="w-3 h-3" />
                          </button>
                        )}
                        {task.status !== 'IN_PROGRESS' && task.status !== 'COMPLETED' && (
                          <button
                            onClick={() => onUpdateStatus(task.id, 'IN_PROGRESS')}
                            title="Move to In Progress"
                            className="p-1 rounded bg-slate-800 text-cyan-400 hover:text-cyan-300"
                          >
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        )}
                        {task.status !== 'BLOCKED' && task.status !== 'COMPLETED' && (
                          <button
                            onClick={() => onUpdateStatus(task.id, 'BLOCKED')}
                            title="Flag as Blocked"
                            className="p-1 rounded bg-slate-800 text-rose-400 hover:text-rose-300"
                          >
                            <AlertOctagon className="w-3 h-3" />
                          </button>
                        )}
                        {task.status !== 'COMPLETED' && (
                          <button
                            onClick={() => onUpdateStatus(task.id, 'COMPLETED')}
                            title="Mark as Completed"
                            className="p-1 rounded bg-slate-800 text-emerald-400 hover:text-emerald-300"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

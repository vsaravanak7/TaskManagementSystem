import React, { useState, useEffect } from 'react';
import {
  FolderKanban,
  CheckCircle2,
  AlertOctagon,
  Flame,
  Clock,
  ArrowUpRight,
  Users,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { getDashboardStats, getProjects } from '../api/client';
import { DashboardStats, Project } from '../types';

interface DashboardPageProps {
  onSelectProject: (projectId: number) => void;
  onOpenAIPlanner: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ onSelectProject, onOpenAIPlanner }) => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [statsData, projectsData] = await Promise.all([
        getDashboardStats(),
        getProjects(),
      ]);
      setStats(statsData);
      setProjects(projectsData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-500 text-sm">
        Loading portfolio analytics and scheduling metrics...
      </div>
    );
  }

  const completionRate = stats && stats.total_tasks > 0
    ? Math.round((stats.completed_tasks / stats.total_tasks) * 100)
    : 0;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Top Welcome Banner */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-r from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2 text-xs font-bold text-brand-400 uppercase tracking-wider">
            <Sparkles className="w-4 h-4" />
            <span>AI-Driven Portfolio Optimization</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
            Executive Project & Schedule Command
          </h2>
          <p className="text-slate-400 text-sm max-w-xl">
            Real-time critical path monitoring, cross-project workload balancing, and PERT uncertainty analysis.
          </p>
        </div>

        <button
          onClick={onOpenAIPlanner}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-white font-semibold text-sm shadow-xl shadow-brand-500/25 transition-all self-start md:self-auto shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>✨ Plan New Project with AI</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Active Projects</p>
            <p className="text-2xl font-bold text-white font-mono">{stats?.active_projects || 0}</p>
            <p className="text-[11px] text-slate-500">Across {stats?.total_projects || 0} total workspaces</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Delivery Velocity</p>
            <p className="text-2xl font-bold text-emerald-400 font-mono">{completionRate}%</p>
            <p className="text-[11px] text-slate-500">{stats?.completed_tasks || 0} of {stats?.total_tasks || 0} tasks done</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Critical Path Tasks</p>
            <p className="text-2xl font-bold text-rose-400 font-mono">{stats?.critical_tasks_count || 0}</p>
            <p className="text-[11px] text-rose-400/80 font-medium">
              {stats?.critical_blocked_count || 0} blocked on critical path
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
            <Flame className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-medium text-slate-400">Overdue / Blocked</p>
            <p className="text-2xl font-bold text-amber-400 font-mono">{stats?.blocked_tasks || 0}</p>
            <p className="text-[11px] text-slate-500">{stats?.overdue_tasks || 0} past planned date</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <AlertOctagon className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Projects & Team Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Projects List */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-white flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-brand-400" />
              <span>Active Project Networks</span>
            </h3>
            <span className="text-xs text-slate-400">{projects.length} Projects</span>
          </div>

          <div className="space-y-3">
            {projects.map((project) => (
              <div
                key={project.id}
                onClick={() => onSelectProject(project.id)}
                className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-brand-500/40 transition-all cursor-pointer group"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-slate-100 group-hover:text-brand-400 transition-colors">
                        {project.name}
                      </h4>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-brand-400 border border-slate-700">
                        {project.status}
                      </span>
                    </div>
                    {project.description && (
                      <p className="text-xs text-slate-400 mt-1 line-clamp-1">{project.description}</p>
                    )}
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-slate-400">
                    <span>Task Progress</span>
                    <span className="font-mono text-slate-200">{project.progress_percentage}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-cyan-400 rounded-full transition-all duration-300"
                      style={{ width: `${project.progress_percentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 mt-3 border-t border-slate-800/80 text-xs text-slate-400">
                  <span>{project.total_tasks} Tasks ({project.completed_tasks} Completed)</span>
                  {project.deadline && (
                    <span className="flex items-center gap-1 text-slate-400 font-mono">
                      <Clock className="w-3.5 h-3.5 text-slate-500" />
                      <span>Target: {project.deadline}</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team Workload Distribution */}
        <div className="space-y-4">
          <h3 className="font-bold text-base text-white flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Cross-Project Workload</span>
          </h3>

          <div className="p-5 rounded-2xl bg-slate-900/70 border border-slate-800 space-y-4">
            {stats?.team_workload.map((member) => (
              <div key={member.id} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-[10px] text-white">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <span className="font-medium text-slate-200">{member.name}</span>
                  </div>
                  <span className={`font-mono text-[11px] font-bold ${
                    member.active_tasks >= 4 ? 'text-amber-400' : 'text-emerald-400'
                  }`}>
                    {member.active_tasks} Active Tasks
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      member.active_tasks >= 4 ? 'bg-amber-400' : 'bg-indigo-400'
                    }`}
                    style={{ width: `${Math.min(100, member.active_tasks * 25)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

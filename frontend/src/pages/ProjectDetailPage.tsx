import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Kanban,
  GitMerge,
  ShieldAlert,
  Users,
  Clock,
  Sparkles,
  CheckCircle2,
  RefreshCw,
  Plus
} from 'lucide-react';
import {
  getProject,
  getTasks,
  getProjectSchedule,
  getProjectHealth,
  updateTaskStatus,
  updateTaskProgress,
  createTask
} from '../api/client';
import { Project, Task, ProjectSchedule, ProjectHealth } from '../types';
import { KanbanBoard } from '../components/tasks/KanbanBoard';
import { GanttChart } from '../components/gantt/GanttChart';
import { RiskHealthCard } from '../components/risk/RiskHealthCard';
import { SmartAssignmentModal } from '../components/assignment/SmartAssignmentModal';

interface ProjectDetailPageProps {
  projectId: number;
  onBack: () => void;
}

export const ProjectDetailPage: React.FC<ProjectDetailPageProps> = ({ projectId, onBack }) => {
  const [project, setProject] = useState<Project | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [schedule, setSchedule] = useState<ProjectSchedule | null>(null);
  const [health, setHealth] = useState<ProjectHealth | null>(null);
  
  const [activeTab, setActiveTab] = useState<'kanban' | 'gantt' | 'risk' | 'team'>('kanban');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Assignment Modal state
  const [selectedTaskForAssign, setSelectedTaskForAssign] = useState<Task | null>(null);

  // New task quick modal
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskO, setNewTaskO] = useState(1.0);
  const [newTaskM, setNewTaskM] = useState(2.0);
  const [newTaskP, setNewTaskP] = useState(4.0);

  useEffect(() => {
    loadAllProjectData();
  }, [projectId]);

  const loadAllProjectData = async () => {
    setIsLoading(true);
    try {
      const [projData, tasksData, schedData, healthData] = await Promise.all([
        getProject(projectId),
        getTasks(projectId),
        getProjectSchedule(projectId),
        getProjectHealth(projectId),
      ]);
      setProject(projData);
      setTasks(tasksData);
      setSchedule(schedData);
      setHealth(healthData);
    } catch (err) {
      console.error('Failed to load project details:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshScheduleAndHealth = async () => {
    setIsRefreshing(true);
    try {
      const [schedData, healthData, tasksData] = await Promise.all([
        getProjectSchedule(projectId),
        getProjectHealth(projectId),
        getTasks(projectId),
      ]);
      setSchedule(schedData);
      setHealth(healthData);
      setTasks(tasksData);
    } catch (err) {
      console.error('Failed to refresh data:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleUpdateStatus = async (taskId: number, newStatus: string) => {
    try {
      await updateTaskStatus(taskId, newStatus);
      await refreshScheduleAndHealth();
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const handleUpdateProgress = async (taskId: number, progress: number) => {
    try {
      await updateTaskProgress(taskId, progress);
      await refreshScheduleAndHealth();
    } catch (err) {
      console.error('Failed to update task progress:', err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    try {
      await createTask({
        project: projectId,
        title: newTaskTitle,
        optimistic_duration: newTaskO,
        most_likely_duration: newTaskM,
        pessimistic_duration: newTaskP,
        status: 'TODO',
      });
      setNewTaskTitle('');
      setIsAddingTask(false);
      await refreshScheduleAndHealth();
    } catch (err) {
      console.error('Failed to create task:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 text-center text-slate-500 text-sm">
        Loading project workspace, CPM calculations, and team members...
      </div>
    );
  }

  if (!project) return null;

  return (
    <div className="space-y-6 animate-fade-in pb-16">
      {/* Back Button & Top Action */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={refreshScheduleAndHealth}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 hover:text-white text-xs font-medium transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin text-brand-400' : ''}`} />
            <span>Recalculate CPM</span>
          </button>

          <button
            onClick={() => setIsAddingTask(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold shadow-md shadow-brand-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Project Header Banner */}
      <div className="p-6 rounded-3xl bg-slate-900 border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl md:text-2xl font-bold text-white tracking-tight">{project.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                {project.status}
              </span>
            </div>
            {project.description && (
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">{project.description}</p>
            )}
          </div>

          <div className="flex items-center gap-6 shrink-0">
            {project.deadline && (
              <div className="text-right">
                <p className="text-[11px] text-slate-500 uppercase tracking-wider">Deadline</p>
                <p className="text-xs font-mono font-bold text-slate-200 flex items-center gap-1 mt-0.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>{project.deadline}</span>
                </p>
              </div>
            )}

            <div className="text-right">
              <p className="text-[11px] text-slate-500 uppercase tracking-wider">Critical Duration</p>
              <p className="text-xs font-mono font-bold text-rose-400 mt-0.5">
                {schedule?.project_duration_days || 0} Days
              </p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800/80">
          <div className="flex justify-between text-xs text-slate-400">
            <span>Overall Completion</span>
            <span className="font-mono text-slate-200 font-semibold">{project.progress_percentage}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-brand-500 to-cyan-400 rounded-full transition-all duration-300"
              style={{ width: `${project.progress_percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex border-b border-slate-800 gap-2">
        <button
          onClick={() => setActiveTab('kanban')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'kanban'
              ? 'border-brand-400 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Kanban className="w-4 h-4" />
          <span>Interactive Kanban ({tasks.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('gantt')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'gantt'
              ? 'border-brand-400 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <GitMerge className="w-4 h-4" />
          <span>Critical Path & Gantt</span>
        </button>

        <button
          onClick={() => setActiveTab('risk')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'risk'
              ? 'border-brand-400 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          <span>Risk & Health Monitoring</span>
          {health && health.risk_level !== 'LOW' && (
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
          )}
        </button>

        <button
          onClick={() => setActiveTab('team')}
          className={`flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all ${
            activeTab === 'team'
              ? 'border-brand-400 text-brand-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Team Allocation ({project.members.length})</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="pt-2">
        {activeTab === 'kanban' && (
          <KanbanBoard
            tasks={tasks}
            onOpenAssignModal={(task) => setSelectedTaskForAssign(task)}
            onUpdateStatus={handleUpdateStatus}
            onUpdateProgress={handleUpdateProgress}
          />
        )}

        {activeTab === 'gantt' && (
          <GanttChart schedule={schedule} isLoading={isLoading} />
        )}

        {activeTab === 'risk' && (
          <RiskHealthCard health={health} isLoading={isLoading} />
        )}

        {activeTab === 'team' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.members.map((member) => (
              <div key={member.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-sm text-white">
                    {member.user_name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-100 text-sm">{member.user_name}</h4>
                    <p className="text-xs text-slate-400">{member.role}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
                  <span>Project Commitment:</span>
                  <span className="font-bold text-brand-400 font-mono">{member.availability_percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Smart Assignment Modal */}
      <SmartAssignmentModal
        taskId={selectedTaskForAssign?.id || null}
        taskTitle={selectedTaskForAssign?.title || ''}
        isOpen={!!selectedTaskForAssign}
        onClose={() => setSelectedTaskForAssign(null)}
        onAssigned={refreshScheduleAndHealth}
      />

      {/* Add Task Modal */}
      {isAddingTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-6 space-y-4">
            <h3 className="font-bold text-base text-white">Add New Task to Network</h3>
            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Integrate Redis Caching"
                  className="w-full px-3.5 py-2 rounded-xl bg-slate-800 border border-slate-700 text-slate-100 text-sm focus:outline-none focus:border-brand-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="text-slate-400 block mb-1">Optimistic (O)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTaskO}
                    onChange={(e) => setNewTaskO(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Most Likely (M)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTaskM}
                    onChange={(e) => setNewTaskM(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 font-mono"
                  />
                </div>
                <div>
                  <label className="text-slate-400 block mb-1">Pessimistic (P)</label>
                  <input
                    type="number"
                    step="0.5"
                    value={newTaskP}
                    onChange={(e) => setNewTaskP(parseFloat(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 font-mono"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingTask(false)}
                  className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20"
                >
                  Create & Run CPM
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

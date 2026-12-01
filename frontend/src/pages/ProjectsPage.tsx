import React, { useState, useEffect } from 'react';
import { FolderKanban, Plus, Clock, ArrowUpRight, Sparkles } from 'lucide-react';
import { getProjects } from '../api/client';
import { Project } from '../types';

interface ProjectsPageProps {
  onSelectProject: (projectId: number) => void;
  onOpenAIPlanner: () => void;
}

export const ProjectsPage: React.FC<ProjectsPageProps> = ({ onSelectProject, onOpenAIPlanner }) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const data = await getProjects();
      setProjects(data);
    } catch (err) {
      console.error('Failed to load projects:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-500 text-sm">Loading project directory...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Project Workspaces</h2>
          <p className="text-xs text-slate-400">Manage task graphs, critical paths, and project member assignments</p>
        </div>

        <button
          onClick={onOpenAIPlanner}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-white font-semibold text-xs shadow-md shadow-brand-500/20 transition-all self-start sm:self-auto"
        >
          <Sparkles className="w-4 h-4" />
          <span>✨ New AI Project</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((project) => (
          <div
            key={project.id}
            onClick={() => onSelectProject(project.id)}
            className="p-6 rounded-2xl bg-slate-900 border border-slate-800 hover:border-brand-500/50 transition-all cursor-pointer group flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                  {project.status}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
              <h3 className="font-bold text-base text-slate-100 group-hover:text-brand-400 transition-colors">
                {project.name}
              </h3>
              {project.description && (
                <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">{project.description}</p>
              )}
            </div>

            <div className="space-y-3 pt-3 border-t border-slate-800/80">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-slate-400">
                  <span>Progress</span>
                  <span className="font-mono text-slate-200 font-semibold">{project.progress_percentage}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-brand-500 to-cyan-400 rounded-full"
                    style={{ width: `${project.progress_percentage}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                <span>{project.total_tasks} Tasks ({project.completed_tasks} Done)</span>
                {project.deadline && (
                  <span className="flex items-center gap-1 font-mono text-[11px]">
                    <Clock className="w-3 h-3 text-slate-500" />
                    <span>{project.deadline}</span>
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

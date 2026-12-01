import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Sparkles,
  Users,
  GitMerge,
  ShieldAlert
} from 'lucide-react';

interface SidebarProps {
  currentView: string;
  onSelectView: (view: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentView, onSelectView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Executive Dashboard', icon: LayoutDashboard },
    { id: 'projects', label: 'Projects & Workspaces', icon: FolderKanban },
    { id: 'planner', label: 'AI WBS Planner', icon: Sparkles, highlight: true },
    { id: 'team', label: 'Team & Skill Roster', icon: Users },
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/40 p-4 flex flex-col justify-between shrink-0 hidden md:flex min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 px-3 mb-2">
            Navigation
          </p>
          <nav className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectView(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-brand-500/10 text-brand-400 border border-brand-500/20 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-800/50 border border-slate-700/50 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
            <GitMerge className="w-4 h-4 text-cyan-400" />
            <span>CPM & PERT Rules</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Deterministic graph traversal computes exact Slack (<code className="text-cyan-300 text-[11px]">LS - ES</code>) and locks Critical Paths.
          </p>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800/80 text-xs text-slate-500 px-3">
        <div className="flex items-center gap-2 mb-1">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-slate-400 font-medium">Explainable AI Core</span>
        </div>
        <p className="text-[11px] text-slate-500">Zero-hallucination structured output.</p>
      </div>
    </aside>
  );
};

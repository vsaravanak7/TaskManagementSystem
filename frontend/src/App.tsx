import React, { useState } from 'react';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { TeamPage } from './pages/TeamPage';
import { AIPlannerModal } from './components/planner/AIPlannerModal';
import { Project } from './types';

export const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
  const [isAIPlannerOpen, setIsAIPlannerOpen] = useState<boolean>(false);

  const handleSelectProject = (projectId: number) => {
    setSelectedProjectId(projectId);
    setCurrentView('project-detail');
  };

  const handleProjectCreated = (newProject: Project) => {
    setSelectedProjectId(newProject.id);
    setCurrentView('project-detail');
  };

  const handleSidebarSelect = (view: string) => {
    if (view === 'planner') {
      setIsAIPlannerOpen(true);
    } else {
      setCurrentView(view);
      setSelectedProjectId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-brand-500/30 selection:text-brand-300">
      {/* Top Navigation */}
      <Navbar
        onOpenAIPlanner={() => setIsAIPlannerOpen(true)}
        activeTab={currentView}
      />

      {/* Main Workspace Layout */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          onSelectView={handleSidebarSelect}
        />

        {/* Content Area */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          {currentView === 'dashboard' && (
            <DashboardPage
              onSelectProject={handleSelectProject}
              onOpenAIPlanner={() => setIsAIPlannerOpen(true)}
            />
          )}

          {currentView === 'projects' && (
            <ProjectsPage
              onSelectProject={handleSelectProject}
              onOpenAIPlanner={() => setIsAIPlannerOpen(true)}
            />
          )}

          {currentView === 'project-detail' && selectedProjectId && (
            <ProjectDetailPage
              projectId={selectedProjectId}
              onBack={() => {
                setCurrentView('dashboard');
                setSelectedProjectId(null);
              }}
            />
          )}

          {currentView === 'team' && <TeamPage />}
        </main>
      </div>

      {/* Global AI Planner Modal */}
      <AIPlannerModal
        isOpen={isAIPlannerOpen}
        onClose={() => setIsAIPlannerOpen(false)}
        onProjectCreated={handleProjectCreated}
      />
    </div>
  );
};

export default App;

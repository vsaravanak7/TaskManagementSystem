import React, { useState } from 'react';
import { X, Sparkles, Clock, GitCommit, CheckCircle2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { generateWBSPlan, acceptWBSPlan } from '../../api/client';
import { AIPlanResponse, Project } from '../../types';

interface AIPlannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProjectCreated: (project: Project) => void;
}

const TEMPLATES = [
  {
    title: "E-Commerce Multi-Vendor Platform",
    prompt: "Build an e-commerce platform with product catalogs, vendor management, cart, Stripe payments, inventory sync, and order tracking."
  },
  {
    title: "AI Customer Support Chatbot",
    prompt: "Develop an AI customer service agent with ticket auto-categorization, knowledge base RAG retrieval, escalation queues, and sentiment analytics."
  },
  {
    title: "Telehealth & Doctor Consultation Portal",
    prompt: "Create a secure telehealth portal with doctor availability calendars, video call consultations, digital prescriptions, and HIPAA-compliant patient records."
  }
];

export const AIPlannerModal: React.FC<AIPlannerModalProps> = ({ isOpen, onClose, onProjectCreated }) => {
  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<AIPlanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSelectTemplate = (template: typeof TEMPLATES[0]) => {
    setTitle(template.title);
    setObjective(template.prompt);
    setError(null);
  };

  const handleGenerate = async () => {
    if (!title.trim() || !objective.trim()) {
      setError('Please provide both a project title and objective.');
      return;
    }
    setError(null);
    setIsGenerating(true);
    try {
      const plan = await generateWBSPlan(title, objective);
      setGeneratedPlan(plan);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to generate plan.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApproveAndCreate = async () => {
    if (!generatedPlan) return;
    setIsSaving(true);
    setError(null);
    try {
      const project = await acceptWBSPlan(title, objective, generatedPlan);
      onProjectCreated(project);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to save project.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-brand-600 to-cyan-500 flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg text-white">AI Work Breakdown Structure (WBS) Planner</h2>
              <p className="text-xs text-slate-400">Decompose raw project objectives into mathematical task networks with PERT & CPM</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {!generatedPlan ? (
            <div className="space-y-5">
              {/* Template quick pills */}
              <div>
                <label className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                  Quick Starter Templates
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  {TEMPLATES.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectTemplate(tmpl)}
                      className="p-3 text-left rounded-xl bg-slate-800/40 border border-slate-700/50 hover:border-brand-500/50 hover:bg-slate-800/80 transition-all text-xs group"
                    >
                      <span className="font-semibold text-slate-200 group-hover:text-brand-400 block mb-1">
                        {tmpl.title}
                      </span>
                      <p className="text-slate-500 line-clamp-2">{tmpl.prompt}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title & Objective Inputs */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Project Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. NextGen Telemedicine App"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 transition-colors"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Project Objective & Requirements Brief
                </label>
                <textarea
                  rows={4}
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Describe what you want to build, key modules, constraints, and target deliverables..."
                  className="w-full px-4 py-3 rounded-xl bg-slate-800/60 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-brand-500 transition-colors resize-none"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/20">
                <div className="flex items-center gap-2 text-brand-400 font-semibold text-sm mb-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>AI Plan Synthesis Complete</span>
                </div>
                <p className="text-xs text-slate-300">{generatedPlan.project_summary}</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>Generated Work Breakdown Structure</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-800 text-brand-400 text-xs border border-slate-700">
                      {generatedPlan.tasks.length} Tasks
                    </span>
                  </h3>
                  <button
                    onClick={() => setGeneratedPlan(null)}
                    className="text-xs text-slate-400 hover:text-slate-200 underline"
                  >
                    ← Edit Prompt
                  </button>
                </div>

                <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                  {generatedPlan.tasks.map((task, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/60 hover:border-slate-600 transition-all space-y-2"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-mono text-slate-500">#{idx + 1}</span>
                            <h4 className="text-sm font-semibold text-slate-100">{task.title}</h4>
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                              {task.required_skill}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">{task.description}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 text-xs">
                          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-300 font-mono">
                            <Clock className="w-3.5 h-3.5 text-cyan-400" />
                            <span>PERT: O:{task.optimistic_duration}d • M:{task.most_likely_duration}d • P:{task.pessimistic_duration}d</span>
                          </div>
                        </div>
                      </div>

                      {task.dependencies && task.dependencies.length > 0 && (
                        <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-1 border-t border-slate-800/60">
                          <GitCommit className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span>Depends on:</span>
                          <div className="flex flex-wrap gap-1">
                            {task.dependencies.map((dep, dIdx) => (
                              <span key={dIdx} className="px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 text-[10px] border border-slate-700">
                                {dep}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>

          {!generatedPlan ? (
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-500 to-cyan-500 hover:from-brand-600 hover:to-cyan-600 text-white font-medium text-sm shadow-lg shadow-brand-500/20 disabled:opacity-50 transition-all"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Plan with Gemini...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate WBS Plan</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleApproveAndCreate}
              disabled={isSaving}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-medium text-sm shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition-all"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating & Calculating CPM...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Approve & Launch Project</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

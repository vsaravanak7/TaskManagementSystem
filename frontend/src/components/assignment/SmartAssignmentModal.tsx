import React, { useState, useEffect } from 'react';
import { X, Award, CheckCircle, Brain, Sparkles, UserCheck, AlertCircle, Loader2 } from 'lucide-react';
import { getCandidatesForTask, assignTaskToUser } from '../../api/client';
import { CandidateResponse, Candidate } from '../../types';

interface SmartAssignmentModalProps {
  taskId: number | null;
  taskTitle: string;
  isOpen: boolean;
  onClose: () => void;
  onAssigned: () => void;
}

export const SmartAssignmentModal: React.FC<SmartAssignmentModalProps> = ({
  taskId,
  taskTitle,
  isOpen,
  onClose,
  onAssigned,
}) => {
  const [data, setData] = useState<CandidateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  useEffect(() => {
    if (isOpen && taskId) {
      loadCandidates();
    } else {
      setData(null);
      setSelectedUserId(null);
      setError(null);
    }
  }, [isOpen, taskId]);

  const loadCandidates = async () => {
    if (!taskId) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await getCandidatesForTask(taskId);
      setData(res);
      if (res.candidates.length > 0) {
        setSelectedUserId(res.candidates[0].user_id);
      }
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to evaluate candidates.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async (userId: number, isAi: boolean = false) => {
    if (!taskId) return;
    setIsAssigning(true);
    setError(null);
    try {
      await assignTaskToUser(taskId, userId, isAi);
      onAssigned();
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || 'Failed to assign task.');
    } finally {
      setIsAssigning(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center shadow-md">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-bold text-lg text-white">Smart Resource Allocation</h2>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-violet-500/10 text-violet-400 border border-violet-500/20 uppercase">
                  Multi-Factor Ranking
                </span>
              </div>
              <p className="text-xs text-slate-400 truncate max-w-md">Task: <strong className="text-slate-200">{taskTitle}</strong></p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {error && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-rose-400 text-sm">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Scoring Formula Explainer */}
          <div className="p-3.5 rounded-xl bg-slate-800/40 border border-slate-700/50 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-slate-300">
              <Sparkles className="w-4 h-4 text-violet-400" />
              <span>Weighted Formula:</span>
            </div>
            <code className="text-indigo-300 font-mono text-[11px] bg-slate-800 px-2 py-1 rounded border border-slate-700">
              Score = 0.5(Skill) + 0.3(Availability) + 0.2(Workload)
            </code>
          </div>

          {isLoading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
              <Loader2 className="w-6 h-6 animate-spin text-brand-400" />
              <p className="text-xs">Evaluating team skill vectors & active workloads...</p>
            </div>
          ) : data?.candidates.length === 0 ? (
            <div className="py-12 text-center text-slate-500 text-sm">
              No project members found. Add team members to the project first.
            </div>
          ) : (
            <div className="space-y-3">
              {data?.candidates.map((candidate: Candidate) => {
                const isSelected = selectedUserId === candidate.user_id;
                const scorePercent = Math.round(candidate.score * 100);

                return (
                  <div
                    key={candidate.user_id}
                    onClick={() => setSelectedUserId(candidate.user_id)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? 'bg-slate-800/90 border-brand-500/80 shadow-lg shadow-brand-500/10'
                        : 'bg-slate-800/40 border-slate-700/60 hover:border-slate-600'
                    }`}
                  >
                    {candidate.is_top_recommendation && (
                      <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold uppercase tracking-wider">
                        <Award className="w-3 h-3" />
                        <span>Best Match</span>
                      </div>
                    )}

                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-sm text-white">
                          {candidate.user_name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-slate-100 text-sm">{candidate.user_name}</h4>
                            <span className="text-xs text-slate-400">({candidate.role})</span>
                          </div>
                          <p className="text-xs text-slate-400">{candidate.user_email}</p>
                        </div>
                      </div>

                      <div className="text-right pr-20">
                        <span className="text-xl font-bold text-brand-400 font-mono">{scorePercent}%</span>
                        <p className="text-[10px] text-slate-500 uppercase tracking-wider">Fit Score</p>
                      </div>
                    </div>

                    {/* Progress bars for each factor */}
                    <div className="grid grid-cols-3 gap-3 text-xs mb-3 pt-2 border-t border-slate-700/40">
                      <div>
                        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                          <span>Skill Match</span>
                          <span className="text-slate-200 font-mono">{Math.round(candidate.skill_score * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full bg-indigo-400 rounded-full" style={{ width: `${candidate.skill_score * 100}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                          <span>Availability</span>
                          <span className="text-slate-200 font-mono">{Math.round(candidate.availability_score * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full bg-cyan-400 rounded-full" style={{ width: `${candidate.availability_score * 100}%` }} />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                          <span>Workload Cap</span>
                          <span className="text-slate-200 font-mono">{Math.round(candidate.workload_score * 100)}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-700 overflow-hidden">
                          <div className="h-full bg-emerald-400 rounded-full" style={{ width: `${candidate.workload_score * 100}%` }} />
                        </div>
                      </div>
                    </div>

                    {/* Explainable Reasoning */}
                    <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-900/60 px-3 py-2 rounded-lg border border-slate-700/40">
                      <CheckCircle className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                      <span>{candidate.reasoning}</span>
                    </div>
                  </div>
                );
              })}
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

          {selectedUserId && (
            <button
              onClick={() => handleAssign(selectedUserId, true)}
              disabled={isAssigning}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white font-medium text-sm shadow-lg shadow-violet-500/20 disabled:opacity-50 transition-all"
            >
              {isAssigning ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Assigning...</span>
                </>
              ) : (
                <>
                  <UserCheck className="w-4 h-4" />
                  <span>Confirm Assignment</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

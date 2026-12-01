import React, { useState, useEffect } from 'react';
import { Users, Award, CheckCircle, Clock } from 'lucide-react';
import { getUsers } from '../api/client';
import { User } from '../types';

export const TeamPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await getUsers();
      setUsers(data);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <div className="py-20 text-center text-slate-500 text-sm">Loading team directory...</div>;
  }

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight">Team & Skill Registry</h2>
        <p className="text-xs text-slate-400">Engineers, technical skill proficiencies, and cross-project active allocations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {users.map((user) => (
          <div key={user.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center font-bold text-base text-white shadow-md">
                  {user.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-100">{user.name}</h3>
                  <span className="text-xs text-slate-400">
                    {user.role === 'PROJECT_MANAGER' ? 'Project Manager' : 'Team Member'}
                  </span>
                </div>
              </div>

              <div className="text-right">
                <span className={`font-mono text-sm font-bold ${
                  user.active_tasks_count >= 4 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {user.active_tasks_count}
                </span>
                <p className="text-[10px] text-slate-500 uppercase">Active Tasks</p>
              </div>
            </div>

            {/* Skills & Proficiencies */}
            <div className="space-y-2 pt-3 border-t border-slate-800/80">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Technical Skills</p>
              <div className="space-y-2">
                {user.user_skills.map((us) => (
                  <div key={us.id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300 font-medium">{us.skill_name}</span>
                      <span className="font-mono text-slate-400">{us.proficiency}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-indigo-400 rounded-full"
                        style={{ width: `${us.proficiency}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

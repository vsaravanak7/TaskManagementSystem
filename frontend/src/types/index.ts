export interface Skill {
  id: number;
  name: string;
  category: string;
}

export interface UserSkill {
  id: number;
  skill: number;
  skill_name: string;
  skill_category: string;
  proficiency: number;
}

export interface User {
  id: number;
  username: string;
  email: string;
  name: string;
  role: 'PROJECT_MANAGER' | 'TEAM_MEMBER' | 'ADMIN';
  avatar_url?: string;
  created_at: string;
  user_skills: UserSkill[];
  active_tasks_count: number;
}

export interface ProjectMember {
  id: number;
  project: number;
  user: number;
  user_name: string;
  user_email: string;
  role: string;
  availability_percentage: number;
  joined_at: string;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  deadline: string | null;
  status: 'PLANNING' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED';
  created_by?: number;
  created_at: string;
  updated_at: string;
  total_tasks: number;
  completed_tasks: number;
  progress_percentage: number;
  members: ProjectMember[];
}

export interface TaskAssignment {
  id: number;
  user: number;
  user_name: string;
  user_email: string;
  score: number;
  skill_score: number;
  availability_score: number;
  workload_score: number;
  reasoning: string;
  is_ai_recommended: boolean;
  assigned_at: string;
}

export interface Task {
  id: number;
  project: number;
  project_name: string;
  title: string;
  description: string;
  status: 'TODO' | 'IN_PROGRESS' | 'BLOCKED' | 'COMPLETED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  required_skill: number | null;
  required_skill_name: string | null;
  optimistic_duration: number;
  most_likely_duration: number;
  pessimistic_duration: number;
  expected_duration: number;
  variance: number;
  earliest_start: number;
  earliest_finish: number;
  latest_start: number;
  latest_finish: number;
  float_time: number;
  is_critical: boolean;
  progress_percentage: number;
  planned_start?: string;
  planned_end?: string;
  actual_start?: string;
  actual_end?: string;
  created_at: string;
  updated_at: string;
  assignment: TaskAssignment | null;
  predecessor_ids: number[];
  successor_ids: number[];
}

export interface Candidate {
  user_id: number;
  user_name: string;
  user_email: string;
  role: string;
  availability_percentage: number;
  active_tasks_count: number;
  score: number;
  skill_score: number;
  availability_score: number;
  workload_score: number;
  reasoning: string;
  is_top_recommendation: boolean;
}

export interface CandidateResponse {
  task_id: number;
  task_title: string;
  required_skill: string | null;
  current_assignment: any | null;
  candidates: Candidate[];
}

export interface ScheduledTask {
  id: number;
  title: string;
  status: string;
  priority: string;
  expected_duration: number;
  variance: number;
  earliest_start: number;
  earliest_finish: number;
  latest_start: number;
  latest_finish: number;
  float_time: number;
  is_critical: boolean;
}

export interface ProjectSchedule {
  project_id: number;
  project_name: string;
  project_duration_days: number;
  critical_path_task_ids: number[];
  tasks: ScheduledTask[];
}

export interface ProjectHealth {
  project_id: number;
  project_name: string;
  health_score: number;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  total_tasks: number;
  completed_tasks: number;
  blocked_tasks: number;
  overdue_tasks: number;
  critical_tasks_count: number;
  critical_tasks_blocked: number;
  unassigned_critical_tasks: number;
  avg_progress: number;
  risk_factors: string[];
  recommendations: string[];
  last_calculated: string;
}

export interface DashboardStats {
  total_projects: number;
  active_projects: number;
  total_tasks: number;
  completed_tasks: number;
  blocked_tasks: number;
  overdue_tasks: number;
  critical_tasks_count: number;
  critical_blocked_count: number;
  team_workload: {
    id: number;
    name: string;
    email: string;
    role: string;
    active_tasks: number;
  }[];
}

export interface AITaskDraft {
  title: string;
  description: string;
  required_skill: string;
  optimistic_duration: number;
  most_likely_duration: number;
  pessimistic_duration: number;
  dependencies: string[];
}

export interface AIPlanResponse {
  project_summary: string;
  tasks: AITaskDraft[];
}

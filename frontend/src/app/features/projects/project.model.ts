export type ProjectStatus = 'Pendiente' | 'En progreso' | 'Completa';

export const PROJECT_STATUSES: ProjectStatus[] = ['Pendiente', 'En progreso', 'Completa'];

export interface Project {
  id: number;
  title: string;
  description: string;
  status: ProjectStatus;
  estimatedCompletion: string;
  createdAt: string;
  totalTasks: number;
  completedTasks: number;
}

export interface CreateProjectRequest {
  title: string;
  description: string;
  estimatedCompletion: string;
}

export interface UpdateProjectRequest {
  title?: string;
  description?: string;
  estimatedCompletion?: string;
}

export interface UpdateProjectStatusRequest {
  status: ProjectStatus;
}

export const PROJECT_STATUS_STYLES: Record<ProjectStatus, string> = {
  Pendiente: 'bg-amber-500/10 text-amber-700 border-amber-500/20 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/25',
  'En progreso': 'bg-sky-500/10 text-sky-700 border-sky-500/20 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/25',
  Completa: 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/25',
};

export function getTodayIsoLocal(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isProjectOverdue(project: Pick<Project, 'estimatedCompletion' | 'status'>): boolean {
  return project.status !== 'Completa' && project.estimatedCompletion < getTodayIsoLocal();
}

export function daysUntilDate(isoDate: string): number {
  const [y, m, d] = isoDate.split('-').map(Number);
  const target = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((target - today) / 86_400_000);
}
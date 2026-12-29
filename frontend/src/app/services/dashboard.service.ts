import { inject, Injectable } from "@angular/core";
import { ApiService } from "./api.service";

export type Status = 'Pendiente' | 'En progreso' | 'Completa';
export type Priority = 'Baja' | 'Media' | 'Alta';

export interface ActivityByDay {
  date: string;
  Pendiente: number;
  'En progreso': number;
  Completa: number;
}

export interface UpcomingTask {
  id: number;
  title: string;
  description: string | null;
  priority: Priority;
  estimated_delivery: string;
}

export interface DashboardHomeResponse {
  project_active: number;
  kpis: Partial<Record<Status, number>>;
  upcoming_tasks: UpcomingTask[];
  count_high: number;
  activity: ActivityByDay[];
}

@Injectable({ providedIn: "root" })
export class DashboardService {
    private apiService = inject(ApiService);
    
    private readonly home = 'dashboard/home';

    getHome() {
        return this.apiService.get<DashboardHomeResponse>(this.home);
    }

}
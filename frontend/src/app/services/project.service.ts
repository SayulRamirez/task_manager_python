import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Project, CreateProjectRequest, UpdateProjectRequest, ProjectStatus } from '../features/projects/project.model';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly apiService = inject(ApiService);

  getAll() {
    return this.apiService.get<Project[]>('project');
  }

  getById(id: number) {
    return this.apiService.get<Project>(`project/${id}`);
  }

  create(payload: CreateProjectRequest) {
    return this.apiService.post<Project>('project', payload);
  }

  update(id: number, payload: UpdateProjectRequest) {
    return this.apiService.patch<Project>(`project/${id}`, payload);
  }

  changeStatus(id: number, status: ProjectStatus) {
    return this.apiService.patch<Project>(`project/${id}/status`, { status });
  }

  delete(id: number) {
    return this.apiService.delete<void>(`project/${id}`);
  }
}
import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { ProjectService } from '../../../../services/project.service';
import { ToastService } from '../../../../services/toas.service';
import { ConfirmModal } from '../../../../shared/confirm-modal/confirm-modal';
import { Kpi } from '../../../../shared/dashboard/kpi/kpi';
import { PROJECT_STATUSES, PROJECT_STATUS_STYLES, isProjectOverdue, Project, daysUntilDate, ProjectStatus } from '../../project.model';

@Component({
  imports: [DatePipe, RouterLink, Kpi, ConfirmModal],
  selector: 'app-project-detail',
  templateUrl: './project-detail.html',
})
export class ProjectDetail implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly projectService = inject(ProjectService);
  private readonly toastService = inject(ToastService);
  
  protected readonly statuses = PROJECT_STATUSES;
  protected readonly statusStyles = PROJECT_STATUS_STYLES;
  protected readonly isOverdue = isProjectOverdue;

  protected readonly project = signal<Project | null>(null);
  protected readonly loading = signal(false);
  protected readonly updatingStatus = signal(false);
  protected readonly showDeleteModal = signal(false);
  protected readonly deleting = signal(false);

  protected readonly taskProgress = computed(() => {
    const p = this.project();
    if (!p || !p.totalTasks) return 0;
    return Math.round((p.completedTasks / p.totalTasks) * 100);
  });

  protected readonly daysInfo = computed(() => {
    const p = this.project();
    if (!p) return { value: 0, label: '', color: 'slate' as const };
    if (p.status === 'Completa') return { value: 'Listo', label: 'Finalizado', color: 'emerald' as const };

    const diff = daysUntilDate(p.estimatedCompletion);
    if (diff < 0) return { value: Math.abs(diff), label: 'Días de retraso', color: 'rose' as const };
    if (diff === 0) return { value: 'Hoy', label: 'Entrega hoy', color: 'amber' as const };
    return { value: diff, label: 'Días restantes', color: 'sky' as const };
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id > 0) this.loadProject(id);
    else this.router.navigate(['/projects']);
  }

  private loadProject(id: number): void {
    this.loading.set(true);
    this.projectService
      .getById(id)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.project.set(data),
        error: () => this.router.navigate(['/projects']),
      });
  }

  protected onStatusChange(event: Event): void {
    const p = this.project();
    if (!p) return;

    const select = event.target as HTMLSelectElement;
    const newStatus = select.value as ProjectStatus;
    if (newStatus === p.status) return;

    this.updatingStatus.set(true);
    this.projectService
      .changeStatus(p.id, newStatus)
      .pipe(finalize(() => this.updatingStatus.set(false)))
      .subscribe({
        next: (updated) => {
          this.project.set(updated);
          this.toastService.success(`Estado actualizado a "${updated.status}"`);
        },
        error: () => {
          select.value = p.status;
        },
      });
  }

  protected confirmDelete(): void {
    const p = this.project();
    if (!p) return;

    this.deleting.set(true);
    this.projectService
      .delete(p.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.toastService.success(`Proyecto "${p.title}" eliminado`);
          this.router.navigate(['/projects']);
        },
        error: () => {},
      });
  }
}
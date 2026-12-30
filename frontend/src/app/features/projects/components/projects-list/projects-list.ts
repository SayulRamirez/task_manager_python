import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize, map } from 'rxjs';
import { ProjectService } from '../../../../services/project.service';
import { ToastService } from '../../../../services/toas.service';
import { ConfirmModal } from '../../../../shared/confirm-modal/confirm-modal';
import { Kpi } from '../../../../shared/dashboard/kpi/kpi';
import { ProjectStatus, PROJECT_STATUSES, PROJECT_STATUS_STYLES, isProjectOverdue, Project } from '../../project.model';
import { LucideLayoutGrid, LucideSearch, LucideTable2 } from '@lucide/angular';


type StatusFilter = 'ALL' | ProjectStatus;
type SortOption = 'recent' | 'delivery' | 'title';
type ViewMode = 'cards' | 'table';

@Component({
  imports: [DatePipe, RouterLink, Kpi, ConfirmModal, LucideSearch, LucideLayoutGrid, LucideTable2],
  selector: 'app-projects-list',
  templateUrl: './projects-list.html',
})
export class ProjectsList implements OnInit {
  private readonly projectService = inject(ProjectService);
  private readonly toastService = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly statuses = PROJECT_STATUSES;
  protected readonly statusStyles = PROJECT_STATUS_STYLES;
  protected readonly isOverdue = isProjectOverdue;

  protected readonly projects = signal<Project[]>([]);
  protected readonly loading = signal(false);
  protected readonly searchTerm = signal('');
  protected readonly sortBy = signal<SortOption>('recent');
  protected readonly viewMode = signal<ViewMode>('cards');
  protected readonly updatingStatusId = signal<number | null>(null);
  protected readonly projectToDelete = signal<Project | null>(null);
  protected readonly deleting = signal(false);

  protected readonly statusFilter = toSignal(
    this.route.queryParamMap.pipe(
      map((params): StatusFilter => {
        const value = params.get('status') as ProjectStatus | null;
        return value && PROJECT_STATUSES.includes(value) ? value : 'ALL';
      })
    ),
    { initialValue: 'ALL' as StatusFilter }
  );

  protected readonly totalCount = computed(() => this.projects().length);
  protected readonly pendingCount = computed(() => this.projects().filter((p) => p.status === 'Pendiente').length);
  protected readonly inProgressCount = computed(() => this.projects().filter((p) => p.status === 'En progreso').length);
  protected readonly completeCount = computed(() => this.projects().filter((p) => p.status === 'Completa').length);
  protected readonly overdueCount = computed(() => this.projects().filter((p) => isProjectOverdue(p)).length);
  protected readonly completionRate = computed(() => {
    const total = this.totalCount();
    return total > 0 ? Math.round((this.completeCount() / total) * 100) : 0;
  });

  protected readonly filteredProjects = computed(() => {
    const query = this.searchTerm().trim().toLowerCase();
    const status = this.statusFilter();
    const sort = this.sortBy();

    const filtered = this.projects().filter((project) => {
      const matchesStatus = status === 'ALL' || project.status === status;
      const matchesQuery =
        !query ||
        project.title.toLowerCase().includes(query) ||
        project.description.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'delivery') return a.estimatedCompletion.localeCompare(b.estimatedCompletion);
      if (sort === 'title') return a.title.localeCompare(b.title, 'es');
      return b.createdAt.localeCompare(a.createdAt) || b.id - a.id;
    });
  });

  protected readonly hasActiveFilters = computed(
    () => this.statusFilter() !== 'ALL' || this.searchTerm().trim().length > 0
  );

  ngOnInit(): void {
    this.loadProjects();
  }

  loadProjects(): void {
    this.loading.set(true);

    this.projectService
      .getAll()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.projects.set(data),
        error: () => {},
      });
  }

  protected setStatusFilter(filter: StatusFilter): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { status: filter === 'ALL' ? null : filter },
      queryParamsHandling: 'merge',
    });
  }

  protected clearFilters(): void {
    this.searchTerm.set('');
    this.setStatusFilter('ALL');
  }

  protected onSearch(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
  }

  protected onSortChange(event: Event): void {
    this.sortBy.set((event.target as HTMLSelectElement).value as SortOption);
  }

  protected onStatusChange(project: Project, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const newStatus = select.value as ProjectStatus;

    if (newStatus === project.status) return;

    this.updatingStatusId.set(project.id);

    this.projectService
      .changeStatus(project.id, newStatus)
      .pipe(finalize(() => this.updatingStatusId.set(null)))
      .subscribe({
        next: (updated) => {
          this.projects.update((list) => list.map((p) => (p.id === updated.id ? updated : p)));
          this.toastService.success(`Estado actualizado a "${updated.status}"`);
        },
        error: () => {
          select.value = project.status;
        },
      });
  }

  protected confirmDelete(): void {
    const target = this.projectToDelete();
    if (!target) return;

    this.deleting.set(true);

    this.projectService
      .delete(target.id)
      .pipe(finalize(() => this.deleting.set(false)))
      .subscribe({
        next: () => {
          this.projects.update((list) => list.filter((p) => p.id !== target.id));
          this.projectToDelete.set(null);
          this.toastService.success(`Proyecto "${target.title}" eliminado`);
        },
        error: () => {},
      });
  }

  protected taskPercent(project: Project): number {
    if (!project.totalTasks) return 0;
    return Math.round((project.completedTasks / project.totalTasks) * 100);
  }

  protected filterPillClass(filter: StatusFilter): string {
    const base = 'rounded-full border px-3 py-1 text-xs font-medium transition-colors duration-200';
    return this.statusFilter() === filter
      ? `${base} border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500`
      : `${base} border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white`;
  }
}
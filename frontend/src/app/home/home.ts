import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import {
  DashboardHomeResponse,
  DashboardService,
  Priority,
  UpcomingTask,
} from '../services/dashboard.service';
import { finalize } from 'rxjs';
import { Kpi } from '../shared/dashboard/kpi/kpi';

@Component({
  imports: [BaseChartDirective, DatePipe, Kpi],
  selector: 'app-home',
  styleUrl: './home.css',
  templateUrl: './home.html',
})
export class Home implements OnInit, OnDestroy {
  private readonly dashboardService = inject(DashboardService);
  private themeObserver?: MutationObserver;

  readonly homeData = signal<DashboardHomeResponse | null>(null);
  readonly loading = signal<boolean>(true);
  
  readonly isDark = signal<boolean>(document.documentElement.classList.contains('dark'));

  readonly projectActive = computed(() => this.homeData()?.project_active ?? 0);
  readonly pendingCount = computed(() => this.homeData()?.kpis?.Pendiente ?? 0);
  readonly inProgressCount = computed(() => this.homeData()?.kpis?.['En progreso'] ?? 0);
  readonly completeCount = computed(() => this.homeData()?.kpis?.Completa ?? 0);
  readonly highPriorityCount = computed(() => this.homeData()?.count_high ?? 0);
  readonly upcomingTasks = computed<UpcomingTask[]>(() => this.homeData()?.upcoming_tasks ?? []);

  readonly lineChartData = computed<ChartConfiguration<'line'>['data']>(() => {
    const activity = this.homeData()?.activity ?? [];
    const dark = this.isDark();

    const pendingColor = dark ? '#fbbf24' : '#d97706';
    const progressColor = dark ? '#38bdf8' : '#0284c7';
    const completeColor = dark ? '#34d399' : '#059669';

    return {
      labels: activity.map((item) => item.date),
      datasets: [
        {
          label: 'Pendiente',
          data: activity.map((item) => item.Pendiente),
          tension: 0.3,
          borderColor: pendingColor,
          backgroundColor: pendingColor,
          pointBackgroundColor: pendingColor,
        },
        {
          label: 'En progreso',
          data: activity.map((item) => item['En progreso']),
          tension: 0.3,
          borderColor: progressColor,
          backgroundColor: progressColor,
          pointBackgroundColor: progressColor,
        },
        {
          label: 'Completa',
          data: activity.map((item) => item.Completa),
          tension: 0.3,
          borderColor: completeColor,
          backgroundColor: completeColor,
          pointBackgroundColor: completeColor,
        },
      ],
    };
  });

  readonly lineChartOptions = computed<ChartConfiguration<'line'>['options']>(() => {
    const dark = this.isDark();
    const tickColor = dark ? '#94a3b8' : '#475569';
    const gridColor = dark ? 'rgba(51, 65, 85, 0.45)' : 'rgba(203, 213, 225, 0.7)';

    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: tickColor,
            boxWidth: 12,
            usePointStyle: true,
          },
        },
      },
      scales: {
        x: {
          ticks: { color: tickColor },
          grid: { color: gridColor },
        },
        y: {
          beginAtZero: true,
          ticks: {
            color: tickColor,
            precision: 0,
          },
          grid: { color: gridColor },
        },
      },
    };
  });

  ngOnInit(): void {
    this.observeThemeChanges();
    this.loadHome();
  }

  ngOnDestroy(): void {
    this.themeObserver?.disconnect();
  }

  loadHome(): void {
    this.loading.set(true);

    this.dashboardService
      .getHome()
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (data) => this.homeData.set(data),
        error: () => {},
      });
  }

  priorityBadgeClass(priority: Priority): string {
    switch (priority) {
      case 'Alta':
        return 'bg-rose-500/10 text-rose-700 dark:text-rose-400';
      case 'Media':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-400';
      case 'Baja':
      default:
        return 'bg-slate-200/80 text-slate-700 dark:bg-slate-700/50 dark:text-slate-300';
    }
  }

  private observeThemeChanges(): void {
    this.isDark.set(document.documentElement.classList.contains('dark'));

    this.themeObserver = new MutationObserver(() => {
      this.isDark.set(document.documentElement.classList.contains('dark'));
    });

    this.themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }
}
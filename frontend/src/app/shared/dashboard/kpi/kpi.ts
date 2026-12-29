import { Component, computed, input } from '@angular/core';

export type ColorKpi = 'indigo' | 'amber' | 'sky' | 'emerald' | 'rose' | 'slate';

interface KpiColorStyles {
  badge: string;
  icon: string;
  bar: string;
}

const KPI_COLOR_STYLES: Record<ColorKpi, KpiColorStyles> = {
  indigo: {
    badge: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-400',
    icon: 'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    bar: 'bg-indigo-600 dark:bg-indigo-400',
  },
  amber: {
    badge: 'bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    icon: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    bar: 'bg-amber-500 dark:bg-amber-400',
  },
  sky: {
    badge: 'bg-sky-500/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-400',
    icon: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    bar: 'bg-sky-500 dark:bg-sky-400',
  },
  emerald: {
    badge: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    icon: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
  },
  rose: {
    badge: 'bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
    icon: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
    bar: 'bg-rose-500 dark:bg-rose-400',
  },
  slate: {
    badge: 'bg-slate-500/10 text-slate-700 dark:bg-slate-500/20 dark:text-slate-300',
    icon: 'bg-slate-500/10 text-slate-600 dark:bg-slate-500/20 dark:text-slate-300',
    bar: 'bg-slate-500 dark:bg-slate-400',
  },
};

@Component({
  imports: [],
  selector: 'app-kpi',
  styleUrl: './kpi.css',
  templateUrl: './kpi.html',
  host: {
    class:
      'flex h-full w-full min-w-0 flex-col rounded-xl border border-slate-200/90 bg-white/95 p-5 shadow-sm backdrop-blur-sm transition-colors duration-300 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/90 dark:shadow-lg dark:hover:border-slate-700',
  },
})
export class Kpi {
  readonly titleKpi = input.required<string>();
  readonly kpi = input<string | number | null>(null);
  readonly summary = input<string>();
  readonly color = input<ColorKpi>('indigo');
  readonly prefix = input<string>('');
  readonly suffix = input<string>('');
  readonly hint = input<string>();
  readonly progress = input<number | null>();
  readonly loading = input<boolean>(false);

  protected readonly colorStyles = computed(() => KPI_COLOR_STYLES[this.color()]);

  protected readonly clampedProgress = computed<number | null>(() => {
    const value = this.progress();
    if (value === null || value === undefined || Number.isNaN(value)) {
      return null;
    }
    return Math.min(100, Math.max(0, value));
  });
}
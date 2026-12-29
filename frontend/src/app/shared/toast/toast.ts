import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../services/toas.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: 'toast.html',
  styleUrl: 'toast.css',
})
export class Toast {
  protected readonly toastService = inject(ToastService);

  borderClass(type: ToastType): string {
    const map: Record<ToastType, string> = {
      error: 'border-rose-200/90 dark:border-rose-500/30',
      success: 'border-emerald-200/90 dark:border-emerald-500/30',
      warning: 'border-amber-200/90 dark:border-amber-500/30',
      info: 'border-sky-200/90 dark:border-sky-500/30',
    };
    return map[type];
  }

  iconBadgeClass(type: ToastType): string {
    const map: Record<ToastType, string> = {
      error: 'bg-rose-500/10 text-rose-600 dark:bg-rose-500/15 dark:text-rose-400',
      success: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
      warning: 'bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
      info: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    };
    return map[type];
  }
}
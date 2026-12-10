import { Component, inject } from '@angular/core';
import { ToastService, ToastType } from '../../services/toas.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    <div
      class="pointer-events-none fixed top-4 left-1/2 z-50 flex w-full max-w-md -translate-x-1/2 flex-col gap-2.5 px-4"
      aria-live="polite"
    >
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          role="alert"
          class="toast-enter pointer-events-auto flex items-start gap-3 rounded-xl border bg-white/95 p-3.5 shadow-lg shadow-slate-900/5 backdrop-blur-md transition-all duration-300 dark:bg-slate-900/95 dark:shadow-2xl dark:shadow-black/40"
          [class]="borderClass(toast.type)"
        >
          <!-- Icono con badge semántico (trazos de Lucide) -->
          <div
            class="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
            [class]="iconBadgeClass(toast.type)"
          >
            @switch (toast.type) {
              @case ('error') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              }
              @case ('success') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
              @case ('warning') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              }
              @case ('info') {
                <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              }
            }
          </div>

          <!-- Texto -->
          <div class="min-w-0 flex-1">
            <p class="text-xs font-semibold text-slate-900 dark:text-white">
              {{ toast.title }}
            </p>
            <p class="mt-0.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              {{ toast.message }}
            </p>
          </div>

          <!-- Botón cerrar -->
          <button
            type="button"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Cerrar notificación"
            class="shrink-0 cursor-pointer rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toast-enter {
      animation: toastSlideDown 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    @keyframes toastSlideDown {
      from {
        opacity: 0;
        transform: translateY(-12px) scale(0.97);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `,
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
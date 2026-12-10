import { Injectable, signal } from '@angular/core';

export type ToastType = 'error' | 'success' | 'warning' | 'info';

export interface ToastItem {
  id: number;
  type: ToastType;
  title: string;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<ToastItem[]>([]);
  readonly toasts = this._toasts.asReadonly();

  private nextId = 0;
  private timers = new Map<number, ReturnType<typeof setTimeout>>();

  show(type: ToastType, message: string, title?: string, duration = 4500): void {
    const id = ++this.nextId;
    const defaultTitles: Record<ToastType, string> = {
      error: 'Ocurrió un error',
      success: 'Operación exitosa',
      warning: 'Atención',
      info: 'Información',
    };

    this._toasts.update((list) => [
      ...list,
      { id, type, title: title ?? defaultTitles[type], message },
    ]);

    if (duration > 0) {
      const timer = setTimeout(() => this.dismiss(id), duration);
      this.timers.set(id, timer);
    }
  }

  error(message: string, title?: string, duration = 5000): void {
    this.show('error', message, title, duration);
  }

  success(message: string, title?: string, duration = 3500): void {
    this.show('success', message, title, duration);
  }

  warning(message: string, title?: string, duration = 4500): void {
    this.show('warning', message, title, duration);
  }

  info(message: string, title?: string, duration = 4000): void {
    this.show('info', message, title, duration);
  }

  dismiss(id: number): void {
    const timer = this.timers.get(id);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(id);
    }
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
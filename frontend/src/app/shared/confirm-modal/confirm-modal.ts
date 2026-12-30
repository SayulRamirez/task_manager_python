import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
})
export class ConfirmModal {
  readonly title = input.required<string>();
  readonly message = input.required<string>();
  readonly confirmLabel = input('Eliminar');
  readonly cancelLabel = input('Cancelar');
  readonly loading = input(false);
  readonly danger = input(true);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected onEscape(): void {
    if (!this.loading()) this.cancelled.emit();
  }
}
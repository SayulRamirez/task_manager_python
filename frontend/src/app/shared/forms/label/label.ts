import { Directive } from '@angular/core';

@Directive({
  selector: 'label[appLabel]',
  host: {
    'class': 'block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5'
  }
})
export class AppLabel {}

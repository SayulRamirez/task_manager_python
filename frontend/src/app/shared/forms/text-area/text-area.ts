import { Directive } from '@angular/core';

@Directive({
  selector: 'textarea[appTextArea]',
  host: {
  'class': 'custom-scrollbar w-full resize-none rounded-lg border border-slate-200/90 bg-slate-50/90 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-indigo-500 focus:bg-white dark:border-slate-700 dark:bg-slate-950/60 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-950',
  }
})
export class AppTextArea {}

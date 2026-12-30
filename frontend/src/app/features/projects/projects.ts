import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, NavigationEnd, RouterLink, RouterOutlet } from '@angular/router';
import { filter, map, startWith } from 'rxjs';

type ProjectsTab = 'all' | 'in-progress' | 'new' | null;

@Component({
  imports: [RouterOutlet, RouterLink],
  selector: 'app-projects',
  styleUrl: './projects.css',
  templateUrl: './projects.html',
})
export class Projects {
  private readonly router = inject(Router);

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url)
    ),
    { initialValue: this.router.url }
  );

  protected readonly activeTab = computed<ProjectsTab>(() => {
    const url = this.currentUrl();
    const [path, query = ''] = url.split('?');
    const params = new URLSearchParams(query);

    if (path.endsWith('/projects/new')) return 'new';
    if (path === '/projects' && params.get('status') === 'En progreso') return 'in-progress';
    if (path === '/projects') return 'all';
    return null;
  });

  protected tabClass(tab: ProjectsTab): string {
    const base = 'shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-200';
    return this.activeTab() === tab
      ? `${base} bg-indigo-600 text-white shadow-sm dark:bg-indigo-500`
      : `${base} text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/80 dark:hover:text-white`;
  }
}

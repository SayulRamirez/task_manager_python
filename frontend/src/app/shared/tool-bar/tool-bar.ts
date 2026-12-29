import {
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  imports: [],
  selector: 'app-tool-bar',
  styleUrl: './tool-bar.css',
  templateUrl: './tool-bar.html',
  host: {
    class:
      'relative z-30 flex h-14 items-center justify-between border-b border-slate-200/90 bg-white/95 px-4 backdrop-blur-sm transition-colors duration-300 dark:border-slate-800 dark:bg-slate-900/50 sm:px-6',
    '(document:click)': 'onDocumentClick($event)',
  }
})
export class ToolBar {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  private readonly profileMenu = viewChild<ElementRef<HTMLElement>>('profileMenu');
  private readonly profileBtn = viewChild<ElementRef<HTMLElement>>('profileBtn');

  readonly isDarkMode = signal<boolean>(document.documentElement.classList.contains('dark'));
  readonly isProfileMenuOpen = signal<boolean>(false);
  readonly touchToggle = output<void>();

  isLoading: any;
  message: any;

  constructor() {
    effect(() => {
      document.documentElement.classList.toggle('dark', this.isDarkMode());
    });
  }

  readonly user = computed(() => {
    const current = this.authService.currentUser();
    if (!current) {
      return {
        alias: '?',
        firstName: '',
        lastName: '',
        email: '',
      };
    }

    const firstName = current.firstName ?? '';
    const lastName = current.lastName ?? '';
    const alias = `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase() || '?';

    return {
      alias,
      firstName,
      lastName,
      email: current.email,
    };
  });

  toggleTheme(): void {
    this.isDarkMode.update((v) => !v);
  }

  toggleProfileMenu(): void {
    this.isProfileMenuOpen.update((v) => !v);
  }

  toggleSidebar(): void {
    this.touchToggle.emit();
  }

  onLogOut(): void {
    this.isProfileMenuOpen.set(false);
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['/auth']),
      error: () => this.router.navigate(['/auth']),
    });
  }

  onDocumentClick(event: MouseEvent): void {
    if (!this.isProfileMenuOpen()) {
      return;
    }

    const target = event.target as Node | null;
    if (!target) {
      return;
    }

    const clickedInsideMenu = this.profileMenu()?.nativeElement.contains(target) ?? false;
    const clickedToggleButton = this.profileBtn()?.nativeElement.contains(target) ?? false;

    if (!clickedInsideMenu && !clickedToggleButton) {
      this.isProfileMenuOpen.set(false);
    }
  }
}
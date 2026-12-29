import { Component, Type, computed, inject, input, signal } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  LucideDot,
  LucideFolderKanban,
  LucideLayoutDashboard,
  LucideSquareCheck,
} from '@lucide/angular';
import { AuthService } from '../../services/auth.service';

interface NavChild {
  label: string;
  route?: string;
  roles?: string[];
}

interface NavItem {
  label: string;
  icon: Type<unknown>;
  route?: string;
  roles?: string[];
  children?: NavChild[];
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgComponentOutlet],
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
  host: {
    class:
      'flex h-screen shrink-0 flex-col border-r border-slate-200/90 bg-white/95 backdrop-blur-sm transition-[width,background-color,border-color] duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900/50',
    '[class.w-64]': 'isSidebarExpanded()',
    '[class.w-16]': '!isSidebarExpanded()',
  },
})
export class Sidebar {
  private readonly authService = inject(AuthService);

  readonly isSidebarExpanded = input<boolean>(true);
  readonly openGroup = signal<string | null>('Mis Tareas');
  readonly iconInputs = { size: 18, strokeWidth: 1.75 };
  readonly childIcon = LucideDot;
  readonly childIconInputs = { size: 16, strokeWidth: 2 };

  private readonly allNavItems: NavItem[] = [
    {
      label: 'Home',
      icon: LucideLayoutDashboard,
      route: '/home',
    },
    {
      label: 'Mis Tareas',
      icon: LucideSquareCheck,
      children: [
        { label: 'Pendientes' },
        { label: 'En progreso' },
        { label: 'Completadas' },
      ],
    },
    {
      label: 'Proyectos',
      icon: LucideFolderKanban,
      route: '/proyects',
    },
    // Ejemplo listo para activar cuando protejas módulos por rol:
    // {
    //   label: 'Usuarios',
    //   icon: LucideShieldCheck,
    //   route: '/users',
    //   roles: ['ADMIN'],
    // },
  ];

  readonly navItems = computed(() => {
    const role = this.authService.currentUser()?.role;

    return this.allNavItems
      .filter((item) => !item.roles || (role !== undefined && item.roles.includes(role)))
      .map((item) => ({
        ...item,
        children: item.children?.filter(
          (child) => !child.roles || (role !== undefined && child.roles.includes(role))
        ),
      }))
      .filter((item) => !item.children || item.children.length > 0);
  });

  toggleGroup(label: string): void {
    if (!this.isSidebarExpanded()) {
      return;
    }
    this.openGroup.update((current) => (current === label ? null : label));
  }
}
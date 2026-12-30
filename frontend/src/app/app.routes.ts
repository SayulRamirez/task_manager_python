import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth';
import { guestGuard } from './core/guards/guest';

export const routes: Routes = [
    {
        path: 'auth',
        canActivate: [guestGuard],
        loadComponent: () => import('./auth/auth').then((route) => route.Auth),
    },
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () =>
            import('./shared/content-module/content-module').then(
                (route) => route.ContentModule
            ),
        children: [
            {
                path: 'home',
                loadComponent: () => import('./home/home').then((route) => route.Home),
            },
            {
                path: '',
                redirectTo: 'home',
                pathMatch: 'full',
            },
            {
                path: 'projects',
                loadChildren: () => import('./features/projects/projects.routes').then((m) => m.PROJECTS_ROUTES),
            },
        ],
    },
    {
        path: '**',
        redirectTo: 'auth',
    },
];
import { Routes } from '@angular/router';
import { ProjectDetail } from './components/project-detail/project-detail';
import { ProjectForm } from './components/projects-form/project-form';
import { ProjectsList } from './components/projects-list/projects-list';
import { Projects } from './projects';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    component: Projects,
    children: [
      { path: '', component: ProjectsList },
      { path: 'new', component: ProjectForm },
      { path: ':id', component: ProjectDetail },
      { path: ':id/edit', component: ProjectForm },
    ],
  },
];
import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { LoginPage } from './features/auth/login.page';
import { RegisterPage } from './features/auth/register.page';
import { ProjectDetailPage } from './features/projects/project-detail.page';
import { ProjectsPage } from './features/projects/projects.page';
import { TaskDetailPage } from './features/tasks/task-detail.page';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: 'register', component: RegisterPage },
  { path: 'projects', component: ProjectsPage, canActivate: [authGuard] },
  { path: 'projects/:projectId', component: ProjectDetailPage, canActivate: [authGuard] },
  { path: 'tasks/:taskId', component: TaskDetailPage, canActivate: [authGuard] },
  { path: '', pathMatch: 'full', redirectTo: 'projects' },
  { path: '**', redirectTo: 'projects' },
];

import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { TrackerComponent } from './pages/tracker/tracker';
import { MsalGuard } from '@azure/msal-angular';
import { ProjectsComponent } from './pages/project/project';
import { UsersComponent } from './pages/user/user';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { 
    path: '', 
    component: MainLayoutComponent, // Layout wraps these pages
    canActivate: [MsalGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'tracker', component: TrackerComponent },
      // placeholders for now
      { path: 'projects', component: ProjectsComponent }, 
      { path: 'users', component: UsersComponent },
    ]
  },
  { path: '**', redirectTo: 'dashboard' }
];
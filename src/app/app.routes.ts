import { Routes } from '@angular/router';
import { LoginComponent } from './pages/login/login';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { TrackerComponent } from './pages/tracker/tracker';
import { MsalGuard } from '@azure/msal-angular';
import { ProjectsComponent } from './pages/project/project';
import { UsersComponent } from './pages/user/user';
import { ScrumComponent } from './pages/scrum/scrum';
import { TasksComponent } from './pages/task/task';
import { WeeklyTaskComponent } from './pages/weeklytask/weeklytask';
import { ProjectTeamComponent } from './pages/project-team/project-team';

export const routes: Routes = [
  // A. Public Route
  { 
    path: 'login', 
    component: LoginComponent 
  },

  // B. Protected App Routes
  { 
    path: '', 
    component: MainLayoutComponent,
    canActivate: [MsalGuard], // Protects everything inside
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'scrum', component: ScrumComponent },
      { path: 'tasks', component: TasksComponent },
      { path: 'weekly', component: WeeklyTaskComponent },
      { path: 'admin', component: ProjectTeamComponent },
      { path: 'reports', component: UsersComponent },
      { path: 'users', component: UsersComponent }, // "Team" in menu

      // Default redirect
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // C. Fallback
  { path: '**', redirectTo: 'login' }
];

// export const routes: Routes = [
//   { path: 'login', component: LoginComponent },
//   { 
//     path: '', 
//     component: MainLayoutComponent, // Layout wraps these pages
//     canActivate: [MsalGuard],
//     children: [
//       { path: 'dashboard', component: DashboardComponent },
//       { path: 'tracker', component: TrackerComponent },
//       // placeholders for now
//       { path: 'projects', component: ProjectsComponent }, 
//       { path: 'users', component: UsersComponent },
//     ]
//   },
//   { path: '**', redirectTo: 'dashboard' }
// ];
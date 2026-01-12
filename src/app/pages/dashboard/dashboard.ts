import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MsalService } from '@azure/msal-angular';

// PrimeNG Modules
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table'; // <--- Added for Task Summary
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule, 
    ButtonModule, 
    AvatarModule, 
    CardModule, 
    TableModule,
    TagModule
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  authService = inject(MsalService);
  name: string = 'User';
  today: Date = new Date();

  // Metrics
  totalTasks = 24;
  completedTasks = 18;
  blockedTasks = 2;

  // Task Summary Data (Mock for now)
  todaysTasks = [
    { user: 'Alex Johnson', task: 'Fix Login API', status: 'Done', time: '4h' },
    { user: 'Sarah Williams', task: 'Design Home Page', status: 'In Progress', time: '3h' },
    { user: 'Mike Brown', task: 'Database Schema', status: 'Blocked', time: '1h' },
    { user: 'Emily Davis', task: 'Unit Testing', status: 'Done', time: '6h' }
  ];

  ngOnInit(): void {
    const activeAccount = this.authService.instance.getActiveAccount();
    if (activeAccount) {
      this.name = activeAccount.name || activeAccount.username;
    }
  }

  getSeverity(status: string) {
    switch (status) {
      case 'Done': return 'success';
      case 'In Progress': return 'info';
      case 'Blocked': return 'danger';
      default: return 'secondary';
    }
  }
}
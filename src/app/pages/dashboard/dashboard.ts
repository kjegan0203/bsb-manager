import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.css']
})
export class DashboardComponent implements OnInit {
  authService = inject(MsalService);
  
  name: string = 'User';
  today: Date = new Date();

  // 1. Top Cards Metrics
  metrics = {
    activeTasks: 3,
    blockers: 1,
    lastWeek: 42,
    monthTotal: 156
  };

  // 2. My In-Progress Tasks (Bottom List)
  activeTasks = [
    { 
      title: 'Refactor Sidebar Navigation', 
      project: 'BSB Manager', 
      time: '4h', 
      status: 'In Progress' 
    },
    { 
      title: 'Database Schema Migration', 
      project: 'Finance API', 
      time: '2.5h', 
      status: 'In Progress' 
    },
    { 
      title: 'Fix Mobile Z-Index Issue', 
      project: 'BSB Manager', 
      time: '0.5h', 
      status: 'Blocked' 
    }
  ];

  ngOnInit(): void {
    // Get User Name from Azure AD
    const account = this.authService.instance.getActiveAccount();
    if (account && account.name) {
      this.name = account.name.split(' ')[0]; // First name only
    }
  }
}
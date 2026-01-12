import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ScrumService, DailyTask } from '../../services/scrum';

// PrimeNG
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { AvatarModule } from 'primeng/avatar';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';

@Component({
  selector: 'app-tracker',
  standalone: true,
  imports: [
    CommonModule, FormsModule, TableModule, ButtonModule, 
    InputTextModule, SelectModule, DatePickerModule, 
    AvatarModule, TooltipModule, TagModule, ToastModule
  ],
  providers: [MessageService],
  templateUrl: './tracker.html',
  styleUrls: ['./tracker.css']
})
export class TrackerComponent implements OnInit {
  scrumService = inject(ScrumService);
  messageService = inject(MessageService);

  // --- DATA ---
  // Mock Users (Ideally fetch from UsersComponent data)
  teamMembers = [
    { id: 'u1', name: 'Alex Johnson', role: 'Dev' },
    { id: 'u2', name: 'Sarah Williams', role: 'QA' },
    { id: 'u3', name: 'Mike Brown', role: 'Scrum Master' }
  ];

  selectedUser: any = null;
  
  // Tasks Lists
  previousTasks: DailyTask[] = []; // Yesterday's incomplete
  todaysTasks: DailyTask[] = [];   // Already saved today
  newEntries: any[] = [];          // Rows currently being added

  // Context
  todayStr = new Date().toISOString().split('T')[0];
  yesterdayStr = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  
  // Configuration
  projects = [
    { label: 'BSB Manager', value: 'BSB' },
    { label: 'Finance API', value: 'FIN' }
  ];
  statuses = ['Todo', 'In Progress', 'Done', 'Blocked'];

  ngOnInit() {
    // Default select first user or none
  }

  // 1. SELECT USER
  selectUser(user: any) {
    this.selectedUser = user;
    this.newEntries = []; // Clear form
    
    // Load Data
    this.loadPreviousTasks();
    this.loadTodayTasks();
    
    // Add one empty row by default
    this.addNewRow(); 
  }

  loadPreviousTasks() {
    this.scrumService.getPreviousTasks(this.selectedUser.id, this.yesterdayStr)
      .subscribe(data => this.previousTasks = data);
  }

  loadTodayTasks() {
    this.scrumService.getTodayTasks(this.selectedUser.id, this.todayStr)
      .subscribe(data => this.todaysTasks = data);
  }

  // 2. ADD / REMOVE ROWS
  addNewRow() {
    this.newEntries.push({
      userId: this.selectedUser.id,
      userName: this.selectedUser.name,
      date: this.todayStr,
      project: 'BSB', // Default
      status: 'Todo',
      timeSpent: 0,
      targetDate: new Date(),
      historyStats: null // To hold dynamic stats
    });
  }

  removeRow(index: number) {
    this.newEntries.splice(index, 1);
  }

  // 3. COPY OVER FUNCTION
  copyOver(task: DailyTask) {
    const newTask = {
      ...task,
      date: this.todayStr,
      timeSpent: 0, // Reset time for today
      status: 'In Progress',
      targetDate: new Date(), // Reset target or keep
      historyStats: null
    };
    delete newTask.id; // Ensure new ID
    
    this.newEntries.unshift(newTask); // Add to top of entry list
    this.messageService.add({ severity: 'info', summary: 'Copied', detail: 'Task moved to today' });
    
    // Trigger stat lookup if Jira ID exists
    if (newTask.jiraId) this.checkHistory(newTask);
  }

  // 4. HISTORY LOOKUP (Triggered on Blur of Jira ID)
  checkHistory(row: any) {
    if (!row.jiraId) return;
    
    this.scrumService.getTicketStats(row.jiraId).subscribe(stats => {
      if (stats) {
        row.historyStats = stats;
      }
    });
  }

  // 5. SAVE ALL
  saveAll() {
    // Filter out empty rows
    const validTasks = this.newEntries.filter(t => t.description && t.timeSpent > 0);
    
    if (validTasks.length === 0) {
      this.messageService.add({ severity: 'warn', summary: 'Empty', detail: 'No valid tasks to save' });
      return;
    }

    this.scrumService.saveMultipleTasks(validTasks).subscribe(() => {
      this.messageService.add({ severity: 'success', summary: 'Saved', detail: `${validTasks.length} tasks logged` });
      this.newEntries = [];
      this.loadTodayTasks(); // Refresh list
      this.addNewRow(); // Reset input
    });
  }
  
  getSeverity(status: string) {
      switch(status) {
          case 'Done': return 'success';
          case 'Blocked': return 'danger';
          case 'In Progress': return 'info';
          default: return 'secondary';
      }
  }

  // inside TrackerComponent class

calculateTotalHours(): number {
    const newTotal = this.newEntries.reduce((acc, curr) => acc + (Number(curr.timeSpent) || 0), 0);
    const savedTotal = this.todaysTasks.reduce((acc, curr) => acc + (Number(curr.timeSpent) || 0), 0);
    return newTotal + savedTotal;
}

getHistoryTooltip(stats: any): string {
    if (!stats) return '';
    return `Started: ${new Date(stats.startDate).toLocaleDateString()} \n Total Spent: ${stats.totalHours}h \n Days Open: ${stats.daysOpen}`;
}
}
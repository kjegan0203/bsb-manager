import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 

// --- PRIMENG v19 IMPORTS ---
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';       // v19 Component
import { Textarea } from 'primeng/textarea';   // v19 Component (Replaces InputTextarea)
import { Badge } from 'primeng/badge';
import { DatePicker } from 'primeng/datepicker'; // v19 Component
import { InputText } from 'primeng/inputtext';
import { ConfirmDialog } from 'primeng/confirmdialog';
import { ConfirmationService } from 'primeng/api';

interface Task {
  id: number;
  title: string;
  project: string;
  date: Date;
  status: string;
  remarks?: string;
}

@Component({
  selector: 'app-task',
  standalone: true,
  providers: [ConfirmationService],
  imports: [
    CommonModule, 
    FormsModule, 
    Button, 
    Dialog, 
    Select, 
    Textarea, // <--- Correct v19 Import
    Badge, 
    DatePicker, 
    InputText, 
    ConfirmDialog
  ],
  templateUrl: './task.html',
  encapsulation: ViewEncapsulation.None,
  styles: [`
    /* 1. Main Layout */
    .screen-container { padding: 1rem; max-width: 1200px; margin: 0 auto; font-family: sans-serif; }
    
    /* 2. Top Bar */
    .top-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      background: white;
      padding: 1rem;
      border-radius: 12px;
      border: 1px solid #e5e7eb;
      flex-wrap: wrap;
      gap: 15px;
    }

    /* 3. Grid System */
    .task-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
    }
    @media (min-width: 768px) { .task-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 1024px) { .task-grid { grid-template-columns: repeat(3, 1fr); } }

    /* 4. Task Card */
    .task-card {
      background: #fff;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.8rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.05);
    }
    .task-card.locked { background: #f8fafc; opacity: 0.75; }
    
    /* 5. Typography */
    .task-title { font-weight: 700; color: #1e293b; font-size: 1.1rem; margin: 0; word-break: break-word; }
    .status-badge { font-size: 0.7rem; text-transform: uppercase; font-weight: 700; color: #94a3b8; display: block; margin-bottom: 4px; }
    
    /* 6. Footer Actions */
    .action-row {
      display: flex;
      justify-content: flex-end;
      gap: 0.5rem;
      margin-top: auto;
      padding-top: 0.8rem;
      border-top: 1px solid #f1f5f9;
      align-items: center;
    }
    
    /* 7. Dialog Styling */
    .form-group { margin-bottom: 1.2rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .form-label { font-weight: 600; color: #334155; }
    
    /* 8. MANUAL FOOTER FOR BUTTONS */
    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 20px;
      padding-top: 15px;
      border-top: 1px solid #e5e7eb;
    }
  `]
})
export class TasksComponent {
  selectedDate = signal<Date>(new Date());
  
  projects = [
    { label: 'BSB Manager', value: 'BSB Manager' },
    { label: 'Infra', value: 'Infra' },
    { label: 'Frontend', value: 'Frontend' }
  ];

  allTasks = signal<Task[]>([
    { id: 1, title: 'Fix Login Issue', project: 'BSB Manager', date: new Date(), status: 'Pending' },
    { id: 2, title: 'Database Backup', project: 'Infra', date: new Date(), status: 'In Progress' },
    { id: 3, title: 'Old Task', project: 'Frontend', date: new Date('2023-01-01'), status: 'Completed' }
  ]);

  currentTasks = computed(() => {
    const selected = this.selectedDate().toDateString();
    return this.allTasks().filter(t => t.date.toDateString() === selected);
  });

  constructor(private confirmationService: ConfirmationService) {}

  isTaskLocked(taskDate: Date): boolean {
    const today = new Date();
    today.setHours(0,0,0,0);
    const tDate = new Date(taskDate);
    tDate.setHours(0,0,0,0);
    const diffTime = today.getTime() - tDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    return diffDays > 3; 
  }

  // --- ACTIONS ---
  displayStatusDialog = false;
  statusTask: Task | null = null;
  statusForm = { status: '', remarks: '' };
  statusOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' }
  ];

  openStatusDialog(task: Task) {
    this.statusTask = task;
    this.statusForm = { status: task.status, remarks: task.remarks || '' };
    this.displayStatusDialog = true;
  }

  saveStatus() {
    if (this.statusTask) {
      this.statusTask.status = this.statusForm.status;
      this.statusTask.remarks = this.statusForm.remarks;
      this.refreshList();
      this.displayStatusDialog = false;
    }
  }

  displayEditDialog = false;
  editTask: any = { title: '', project: '' }; 
  isNewTask = false;

  openEditDialog(task?: Task) {
    if (task) {
      this.isNewTask = false;
      this.editTask = { ...task }; 
    } else {
      this.isNewTask = true;
      this.editTask = { title: '', project: '', date: this.selectedDate(), status: 'Pending' };
    }
    this.displayEditDialog = true;
  }

  saveTask() {
    if (this.isNewTask) {
      const newTask = { ...this.editTask, id: Date.now(), date: this.selectedDate() };
      this.allTasks.update(list => [...list, newTask]);
    } else {
      this.allTasks.update(list => list.map(t => t.id === this.editTask.id ? this.editTask : t));
    }
    this.displayEditDialog = false;
  }

  confirmDelete(task: Task) {
    this.confirmationService.confirm({
      message: 'Delete this task?',
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.allTasks.update(list => list.filter(t => t.id !== task.id));
      }
    });
  }

  refreshList() {
    this.allTasks.update(t => [...t]); 
  }
}
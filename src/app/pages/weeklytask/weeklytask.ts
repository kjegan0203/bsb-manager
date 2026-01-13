import { Component, computed, signal, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 

// --- PRIMENG v19 IMPORTS ---
import { Button } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Select } from 'primeng/select';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';     // NEW: For Details
import { DatePicker } from 'primeng/datepicker'; // NEW: To change dates
import { InputNumber } from 'primeng/inputnumber'; // NEW: For Story Points
import { Badge } from 'primeng/badge';

interface Task {
  id: number;
  title: string;
  project: string;
  storyPoints: number; // NEW
  status: string;
  details?: string;    // NEW
  date: Date;
}

@Component({
  selector: 'app-weekly-plan',
  standalone: true,
  imports: [
    CommonModule, FormsModule, Button, Dialog, Select, InputText, 
    Textarea, DatePicker, InputNumber, Badge
  ],
  templateUrl: './weeklytask.html',
  encapsulation: ViewEncapsulation.None,
  styles: [`
    /* --- LAYOUT UTILS --- */
    .w-full { width: 100% !important; }

    /* --- FIXED DIALOG LAYOUT --- */
    /* Instead of Grid, we use Flex with wrapping */
    .form-row-responsive {
        display: flex;
        flex-wrap: wrap; /* Key fix: Wraps to new line on mobile */
        gap: 1rem;
        margin-bottom: 1rem;
    }

    /* Items will try to be 50%, but won't shrink below 200px */
    .flex-item {
        flex: 1 1 200px; 
        min-width: 0; /* Prevents flex items from overflowing container */
    }
    
    /* Ensure PrimeNG inputs fill their container */
    ::ng-deep .p-inputnumber, 
    ::ng-deep .p-datepicker,
    ::ng-deep .p-select {
        width: 100%;
    }
    
    ::ng-deep .p-inputnumber-input {
        width: 100% !important; /* Force input to fill wrapper */
    }

    /* --- EXISTING STYLES (Keep these) --- */
    .week-container { max-width: 100%; padding: 1rem; font-family: 'Segoe UI', sans-serif; }
    .week-header { 
        display: flex; justify-content: space-between; align-items: center; 
        margin-bottom: 1rem; background: white; padding: 1rem; 
        border-radius: 12px; border: 1px solid #e5e7eb; 
    }
    .week-title { font-size: 1.2rem; font-weight: 800; color: #1e293b; }
    .jump-link { font-size: 0.8rem; color: #3b82f6; cursor: pointer; text-decoration: underline; }
    
    .week-grid { display: grid; gap: 1rem; grid-template-columns: 1fr; } 
    @media (min-width: 768px) { .week-grid { grid-template-columns: repeat(2, 1fr); } }
    @media (min-width: 1400px) { .week-grid { grid-template-columns: repeat(4, 1fr); } }

    .day-column { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; display: flex; flex-direction: column; min-height: 250px; }
    .day-column.today { border: 2px solid #3b82f6; background: #eff6ff; }
    .day-header { padding: 0.8rem; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: white; border-radius: 10px 10px 0 0; }
    .day-body { padding: 0.5rem; display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
    
    .mini-task { background: white; padding: 0.75rem; border-radius: 8px; border: 1px solid #e2e8f0; box-shadow: 0 1px 2px rgba(0,0,0,0.05); cursor: pointer; transition: transform 0.1s; }
    .mini-task:hover { transform: translateY(-2px); border-color: #94a3b8; }
    .mini-task-title { font-size: 0.9rem; font-weight: 600; color: #1e293b; margin-bottom: 6px; line-height: 1.3; }
    
    .sp-badge { background: #f1f5f9; padding: 2px 6px; border-radius: 4px; font-size: 0.7rem; font-weight: bold; color: #475569; }
    .status-row { font-size: 0.75rem; color: #64748b; display: flex; align-items: center; gap: 5px; }

    .form-group { margin-bottom: 1rem; display: flex; flex-direction: column; gap: 0.5rem; }
    .form-label { font-weight: 600; font-size: 0.9rem; color: #334155; }
    .dialog-footer { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; padding-top: 15px; border-top: 1px solid #e5e7eb; }
    /* --- 1. BASE DAY COLUMN --- */
    .day-column { 
        background: #ffffff; 
        border: 1px solid #e2e8f0; 
        border-radius: 10px; 
        display: flex; 
        flex-direction: column; 
        min-height: 250px; 
        transition: all 0.2s ease;
    }

    /* --- 2. WEEKEND STYLING (Relaxed Grey) --- */
    .day-column.weekend {
        background-color: #f8fafc; 
        /* Optional: Subtle diagonal stripes for 'non-working' feel */
        background-image: repeating-linear-gradient(
            45deg,
            #f8fafc,
            #f8fafc 10px,
            #f1f5f9 10px,
            #f1f5f9 20px
        );
        border-color: #cbd5e1;
    }
    .day-column.weekend .day-header {
        background: transparent; /* Let stripes show through or match grey */
        border-bottom-color: #cbd5e1;
        opacity: 0.8;
    }
    .day-column.weekend .day-name { color: #64748b; }

    /* --- 3. HOLIDAY STYLING (Celebratory Red) --- */
    .day-column.holiday {
        background-color: #fff1f2; /* Rose-50 */
        border-color: #fda4af;     /* Rose-300 */
        box-shadow: 0 4px 6px -1px rgba(225, 29, 72, 0.1); /* Subtle red glow */
    }
    .day-column.holiday .day-header {
        background: #ffe4e6;       /* Rose-100 */
        border-bottom: 1px solid #fda4af;
        color: #be123c;            /* Rose-700 */
    }
    .day-column.holiday .day-name { color: #be123c; }

    /* --- 4. TODAY HIGHLIGHT (Overrides others) --- */
    .day-column.today {
        border: 2px solid #3b82f6 !important;
        background: #eff6ff !important;
        background-image: none !important; /* Remove stripes if today is weekend */
        box-shadow: 0 4px 6px -1px rgba(59, 130, 246, 0.2);
    }
    .day-column.today .day-header {
        background: #dbeafe !important;
        border-bottom-color: #93c5fd !important;
    }

    /* --- 5. BADGES & MESSAGES --- */
    .holiday-badge {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-size: 0.65rem;
        background: #e11d48; /* Rose-600 */
        color: white;
        padding: 2px 6px;
        border-radius: 4px;
        text-transform: uppercase;
        font-weight: 700;
        letter-spacing: 0.5px;
        margin-left: 6px;
    }

    .weekend-badge {
        font-size: 0.65rem;
        background: #94a3b8; /* Slate-400 */
        color: white;
        padding: 2px 6px;
        border-radius: 4px;
        text-transform: uppercase;
        font-weight: 700;
        margin-left: 6px;
    }

    .relax-message {
        margin-top: 1rem;
        text-align: center;
        color: #94a3b8;
        font-size: 0.85rem;
        font-style: italic;
        display: flex;
        flex-direction: column;
        gap: 5px;
        align-items: center;
    }
    
    .relax-icon { font-size: 1.5rem; opacity: 0.6; }
`]
})
export class WeeklyTaskComponent {
  currentWeekStart = signal<Date>(this.getMonday(new Date()));

  // Mock Data
  allTasks = signal<Task[]>([
    { id: 1, title: 'Weekly Planning', project: 'BSB', storyPoints: 2, date: new Date(), status: 'Pending' },
    { id: 2, title: 'API Integration', project: 'Infra', storyPoints: 5, date: new Date(), status: 'In Progress' }
  ]);

  // Dropdown Options
  projects = [
    { label: 'BSB Manager', value: 'BSB' },
    { label: 'Infra', value: 'Infra' },
    { label: 'Dev', value: 'Dev' }
  ];

  statusOptions = [
    { label: 'Pending', value: 'Pending' },
    { label: 'In Progress', value: 'In Progress' },
    { label: 'Completed', value: 'Completed' },
    { label: 'Blocked', value: 'Blocked' }
  ];

  // Helper: Generate Week Days
  weekDays = computed(() => {
    const start = this.currentWeekStart();
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }
    return days;
  });

  getMonday(d: Date) {
    d = new Date(d);
    const day = d.getDay();
    const diff = d.getDate() - day + (day == 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  // Navigation
  nextWeek() {
    const next = new Date(this.currentWeekStart());
    next.setDate(next.getDate() + 7);
    this.currentWeekStart.set(next);
  }
  prevWeek() {
    const prev = new Date(this.currentWeekStart());
    prev.setDate(prev.getDate() - 7);
    this.currentWeekStart.set(prev);
  }
  jumpToToday() {
    this.currentWeekStart.set(this.getMonday(new Date()));
  }

  // Task Filtering
  getTasksForDay(date: Date): Task[] {
    const dateStr = date.toDateString();
    return this.allTasks().filter(t => t.date.toDateString() === dateStr);
  }
  isToday(date: Date): boolean { return date.toDateString() === new Date().toDateString(); }

  // --- ADD / EDIT LOGIC ---
  displayDialog = false;
  
  // Model for the Form
  taskForm: any = { 
    title: '', 
    project: '', 
    date: new Date(), 
    storyPoints: 0, 
    status: 'Pending', 
    details: '' 
  };

  // Open Dialog
  // If 'date' is passed, we pre-fill it. 
  // User can still change it in the dialog (solving your issue).
  openAddTask(date?: Date) {
    this.taskForm = {
      title: '',
      project: '',
      date: date || new Date(), // Default to clicked date or Today
      storyPoints: 1,
      status: 'Pending',
      details: ''
    };
    this.displayDialog = true;
  }

  saveTask() {
    if (this.taskForm.title && this.taskForm.date) {
      const t: Task = {
        id: Date.now(),
        title: this.taskForm.title,
        project: this.taskForm.project,
        date: this.taskForm.date,
        storyPoints: this.taskForm.storyPoints,
        status: this.taskForm.status,
        details: this.taskForm.details
      };
      
      this.allTasks.update(list => [...list, t]);
      this.displayDialog = false;
    }
  }

  // 1. Define your holidays (Format: YYYY-MM-DD)
  holidays = ['2026-01-26', '2026-08-15', '2026-10-02', '2026-12-25']; 

  // 2. Helper to check for Weekend (Saturday=6, Sunday=0)
  isWeekend(date: Date): boolean {
    const day = date.getDay();
    return day === 0 || day === 6; // 0=Sun, 6=Sat
  }

  // Helper to check for Holiday
  isHoliday(date: Date): boolean {
    // Ensure accurate local date string comparison
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${d}`;
    return this.holidays.includes(dateStr);
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';

// PrimeNG Imports (v18+)
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';

@Component({
  selector: 'app-scrum',
  standalone: true,
  imports: [
    CommonModule, FormsModule, 
    ButtonModule, AvatarModule, InputTextModule, 
    SelectModule, DatePickerModule, 
    TooltipModule, TagModule
  ],
  templateUrl: './scrum.html',
  styleUrls: ['./scrum.css'],
  animations: [
    trigger('listAnimation', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(15px)' }),
          stagger(60, [
            animate('0.3s ease-out', style({ opacity: 1, transform: 'none' }))
          ])
        ], { optional: true })
      ])
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('0.3s ease-out', style({ opacity: 1 }))
      ])
    ])
  ]
})
export class ScrumComponent implements OnInit {
  selectedUserIndex = 0;
  dateOffset = 0; 
  
  // -- EDIT MODE STATES --
  isEditMode = false;
  editingTaskId: any = null;

  // -- FORM FIELDS --
  newProject: any = null;
  newTaskDesc = '';
  newHours: number | null = null;
  newEndDate: Date | null = null;
  newStoryPoints: number | null = null;

  // Project Options
  projects = [
    { label: 'BSB Manager', value: 'BSB Manager' },
    { label: 'Finance API', value: 'Finance API' },
    { label: 'HR Portal', value: 'HR Portal' },
    { label: 'Mobile App', value: 'Mobile App' }
  ];

  // Team Data
  team = [
    { id: 'u1', name: 'Alex', role: 'Dev', initials: 'AJ', color: '#4f46e5', online: true },
    { id: 'u2', name: 'Sarah', role: 'QA', initials: 'SW', color: '#ec4899', online: true },
    { id: 'u3', name: 'Mike', role: 'Lead', initials: 'MB', color: '#f59e0b', online: false }
  ];

  currentTasks: any[] = [];

  // MOCK DB (With IDs)
  mockDB: any = {
    'u1': {
      today: [
        { id: 101, desc: 'Refactor Sidebar Navigation', project: 'BSB Manager', hrs: 4, done: true, sp: 3, end: '2026-10-25' },
        { id: 102, desc: 'Fix Mobile Z-Index', project: 'BSB Manager', hrs: 1, done: false, sp: 1, end: '2026-10-26' }
      ],
      history: []
    },
    'u2': { today: [], history: [] },
    'u3': { today: [], history: [] }
  };

  ngOnInit() {
    this.loadTasks();
  }

  selectMember(index: number) {
    this.selectedUserIndex = index;
    this.dateOffset = 0; 
    this.cancelEdit(); 
    this.loadTasks();
  }

  toggleDate(dir: number) {
    this.dateOffset += dir;
    if (this.dateOffset > 0) this.dateOffset = 0;
    this.cancelEdit(); 
    this.loadTasks();
  }

  loadTasks() {
    const userId = this.team[this.selectedUserIndex].id;
    const userData = this.mockDB[userId] || { today: [], history: [] };
    this.currentTasks = this.dateOffset === 0 ? [...userData.today] : [...userData.history];
  }

  // --- EDIT LOGIC ---
  startEdit(task: any) {
    if (this.dateOffset !== 0) return; // Only edit today's tasks
    this.isEditMode = true;
    this.editingTaskId = task.id;

    // Fill Form
    this.newTaskDesc = task.desc;
    this.newHours = task.hrs;
    this.newStoryPoints = task.sp;
    this.newEndDate = task.end ? new Date(task.end) : null;
    this.newProject = this.projects.find(p => p.value === task.project);
  }

  saveTask() {
    if (!this.newTaskDesc || !this.newProject) return;

    if (this.isEditMode) {
      // UPDATE
      const index = this.currentTasks.findIndex(t => t.id === this.editingTaskId);
      if (index !== -1) {
        this.currentTasks[index] = {
          ...this.currentTasks[index],
          desc: this.newTaskDesc,
          project: this.newProject.value,
          hrs: this.newHours || 0,
          sp: this.newStoryPoints || 0,
          end: this.newEndDate
        };
      }
    } else {
      // ADD
      this.currentTasks.push({ 
        id: Date.now(),
        desc: this.newTaskDesc, 
        project: this.newProject.value, 
        hrs: this.newHours || 0, 
        sp: this.newStoryPoints || 0,
        end: this.newEndDate,
        done: false
      });
    }
    this.cancelEdit();
  }

  deleteTask() {
    if (this.editingTaskId) {
      this.currentTasks = this.currentTasks.filter(t => t.id !== this.editingTaskId);
      this.cancelEdit();
    }
  }

  cancelEdit() {
    this.isEditMode = false;
    this.editingTaskId = null;
    this.newTaskDesc = '';
    this.newHours = null;
    this.newStoryPoints = null;
    this.newEndDate = null;
    this.newProject = null;
  }

  toggleDone(task: any) {
    task.done = !task.done;
  }
}
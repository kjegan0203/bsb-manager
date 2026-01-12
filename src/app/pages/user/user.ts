import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect'; // <--- KEY FOR MULTIPLE PROJECTS
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [
    CommonModule, FormsModule, 
    TableModule, ButtonModule, DialogModule, 
    InputTextModule, SelectModule, MultiSelectModule, TagModule, 
    ToastModule, ConfirmDialogModule, AvatarModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './user.html',
  styleUrls: ['./user.css']
})
export class UsersComponent implements OnInit {
  messageService = inject(MessageService);
  confirmationService = inject(ConfirmationService);

  userDialog: boolean = false;
  dialogHeader: string = '';

  // 1. Available Projects (Source for Dropdown)
  availableProjects = [
    { name: 'BSB Manager', code: 'BSB' },
    { name: 'Finance API', code: 'FIN' },
    { name: 'HR Portal', code: 'HRP' },
    { name: 'Legacy Archive', code: 'LEG' }
  ];

  // 2. Roles
  roles = [
    { label: 'Developer', value: 'Developer' },
    { label: 'QA Tester', value: 'QA' },
    { label: 'Scrum Master', value: 'Scrum Master' },
    { label: 'Product Owner', value: 'PO' }
  ];

  // 3. Team Members Data
  users = [
    { 
      id: '1', 
      name: 'Alex Johnson', 
      email: 'alex.j@company.com', 
      role: 'Developer', 
      assignedProjects: ['BSB', 'FIN'] // <--- Mapped to multiple codes
    },
    { 
      id: '2', 
      name: 'Sarah Williams', 
      email: 'sarah.w@company.com', 
      role: 'QA', 
      assignedProjects: ['BSB'] 
    },
    { 
      id: '3', 
      name: 'Mike Brown', 
      email: 'mike.b@company.com', 
      role: 'Scrum Master', 
      assignedProjects: ['BSB', 'FIN', 'HRP'] 
    }
  ];

  user: any = {};

  ngOnInit() {}

  openNew() {
    this.user = { role: 'Developer', assignedProjects: [] };
    this.dialogHeader = 'Add Team Member';
    this.userDialog = true;
  }

  editUser(u: any) {
    this.user = { ...u }; // Copy to avoid direct edit
    this.dialogHeader = 'Edit Member';
    this.userDialog = true;
  }

  saveUser() {
    if (this.user.name && this.user.email) {
      if (this.user.id) {
        // Update
        const index = this.users.findIndex(u => u.id === this.user.id);
        this.users[index] = this.user;
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'User updated' });
      } else {
        // Create
        this.user.id = Math.random().toString(36).substr(2, 9);
        this.users.push(this.user);
        this.messageService.add({ severity: 'success', summary: 'Added', detail: 'New member added' });
      }
      this.userDialog = false;
      this.user = {};
    }
  }

  deleteUser(u: any) {
    this.confirmationService.confirm({
      message: 'Remove ' + u.name + ' from the team?',
      header: 'Confirm Removal',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.users = this.users.filter(val => val.id !== u.id);
        this.messageService.add({ severity: 'success', summary: 'Removed', detail: 'User deleted' });
      }
    });
  }

  // Helper to get project Name from Code (for display)
  getProjectName(code: string) {
    const proj = this.availableProjects.find(p => p.code === code);
    return proj ? proj.name : code;
  }
}
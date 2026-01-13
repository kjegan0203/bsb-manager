import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MsalService } from '@azure/msal-angular';

// PrimeNG Modules
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { ConfirmationService, MessageService } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [
    CommonModule, FormsModule, AvatarModule,
    TableModule, ButtonModule, DialogModule, 
    InputTextModule, TextareaModule, SelectModule, TagModule, 
    ToastModule, ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './project.html',
  styleUrls: ['./project.css']
})
export class ProjectsComponent implements OnInit {
  messageService = inject(MessageService);
  confirmationService = inject(ConfirmationService);

  // Toggle for Dialog
  projectDialog: boolean = false;
  
  // Header "New Project" / "Edit Project"
  dialogHeader: string = '';

  // Data Source
  projects = [
    { id: '1', code: 'BSB', name: 'BSB Manager', description: 'Internal HR Tool', status: 'Active' },
    { id: '2', code: 'FIN', name: 'Finance API', description: ' SOAP to REST Migration', status: 'Active' },
    { id: '3', code: 'LEG', name: 'Legacy Archive', description: 'Read-only archive data', status: 'Inactive' }
  ];

  // Form Model
  project: any = {};
  
  // Dropdown Options
  statuses = [
    { label: 'Active', value: 'Active' },
    { label: 'Inactive', value: 'Inactive' }
  ];

  ngOnInit() {}

  openNew() {
    this.project = { status: 'Active' }; // Default
    this.dialogHeader = 'Add New Project';
    this.projectDialog = true;
  }

  editProject(proj: any) {
    this.project = { ...proj }; // Copy object to avoid direct table edit
    this.dialogHeader = 'Edit Project';
    this.projectDialog = true;
  }

  saveProject() {
    if (this.project.name && this.project.code) {
      if (this.project.id) {
        // UPDATE LOGIC
        const index = this.projects.findIndex(p => p.id === this.project.id);
        this.projects[index] = this.project;
        this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Project updated' });
      } else {
        // CREATE LOGIC
        this.project.id = this.createId();
        this.projects.push(this.project);
        this.messageService.add({ severity: 'success', summary: 'Created', detail: 'New project added' });
      }
      this.projectDialog = false;
      this.project = {};
    }
  }

  deleteProject(proj: any) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete ' + proj.name + '?',
      header: 'Confirm',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.projects = this.projects.filter(val => val.id !== proj.id);
        this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Project removed' });
      }
    });
  }

  // Simple ID generator for demo
  createId(): string {
    return Math.random().toString(36).substr(2, 9);
  }

  getSeverity(status: string) {
    return status === 'Active' ? 'success' : 'danger';
  }
}
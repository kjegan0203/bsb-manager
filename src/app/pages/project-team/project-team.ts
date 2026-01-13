import { Component, signal, computed, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';

// Services
import { ProjectTeamService, Project, TeamMember } from './../../services/project-team';
import { MessageService, ConfirmationService } from 'primeng/api';

// PrimeNG Imports
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { Dialog } from 'primeng/dialog'; 
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select'; 
import { MultiSelectModule } from 'primeng/multiselect';
import { Tag } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-project-team',
  standalone: true,
  imports: [
    CommonModule, FormsModule, 
    TableModule, ButtonModule, Dialog, InputTextModule, 
    SelectModule, MultiSelectModule, Tag, ToastModule, ConfirmDialogModule,
    TabsModule
  ],
  providers: [MessageService, ConfirmationService],
  templateUrl: './project-team.html',
  styles: [`
    .form-field { margin-bottom: 1.25rem; }
    label { font-weight: 600; color: #334155; margin-bottom: 0.5rem; display: block; }
  `]
})
export class ProjectTeamComponent implements OnInit {
  
  private projectService = inject(ProjectTeamService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);

  // --- DATA STATE ---
  loading = signal<boolean>(true); // Loading Indicator
  projects = signal<Project[]>([]);
  teamMembers = signal<TeamMember[]>([]);

  roles = [
    { label: 'Developer', value: 'Developer' },
    { label: 'QA/Scrum Master', value: 'QA/Scrum Master' },
    { label: 'Tester', value: 'Tester' }
  ];

  projectOptions = computed(() => 
    this.projects().map(p => ({ label: `${p.name} (${p.abbr})`, value: p.id }))
  );

  // --- UI STATE ---
  displayProjectDialog = false;
  displayMemberDialog = false;
  projectForm: Partial<Project> = {};
  memberForm: Partial<TeamMember> = {};
  isEditMode = false;

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading.set(true);

    // Load both collections in parallel
    forkJoin({
      projects: this.projectService.getProjects(),
      members: this.projectService.getTeamMembers()
    }).pipe(
      finalize(() => this.loading.set(false))
    ).subscribe({
      next: (results) => {
        this.projects.set(results.projects);
        this.teamMembers.set(results.members);
      },
      error: (err) => {
        console.error('Error loading data', err);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Failed to load data' });
      }
    });
  }

  // ==========================================
  // PROJECT OPERATIONS
  // ==========================================
  
  openAddProject() {
    this.isEditMode = false;
    this.projectForm = { name: '', abbr: '' };
    this.displayProjectDialog = true;
  }

  openEditProject(project: Project) {
    this.isEditMode = true;
    this.projectForm = { ...project }; 
    this.displayProjectDialog = true;
  }

  deleteProject(id: string) {
    this.confirmationService.confirm({
      message: 'Are you sure you want to delete this project?',
      header: 'Confirm Delete',
      icon: 'pi pi-exclamation-triangle',
      accept: async () => {
        this.loading.set(true);
        try {
          await this.projectService.deleteProject(id);
          // UI Update
          this.projects.update(list => list.filter(p => p.id !== id));
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Project removed' });
        } catch (error) {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not delete project' });
        } finally {
          this.loading.set(false);
        }
      }
    });
  }

  async saveProject() {
    if (this.projectForm.name && this.projectForm.abbr) {
      this.loading.set(true);
      try {
        if (this.isEditMode && this.projectForm.id) {
          // UPDATE
          const updated = this.projectForm as Project;
          await this.projectService.updateProject(updated);
          // UI Update
          this.projects.update(list => list.map(p => p.id === updated.id ? updated : p));
          this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Project details updated' });
        } else {
          // CREATE
          const { id, ...newProject } = this.projectForm; 
          const docRef = await this.projectService.addProject({
            name: newProject.name!,
            abbr: newProject.abbr!.toUpperCase()
          });
          // UI Update
          const createdProject = { id: docRef.id, name: newProject.name!, abbr: newProject.abbr!.toUpperCase() };
          this.projects.update(list => [...list, createdProject]);
          this.messageService.add({ severity: 'success', summary: 'Created', detail: 'New Project added' });
        }
        this.displayProjectDialog = false;
      } catch (error) {
        console.error(error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Operation failed' });
      } finally {
        this.loading.set(false);
      }
    }
  }

  // ==========================================
  // TEAM MEMBER OPERATIONS
  // ==========================================

  openAddMember() {
    this.isEditMode = false;
    this.memberForm = { email: '', role: 'Developer', assignedProjectIds: [] };
    this.displayMemberDialog = true;
  }

  openEditMember(member: TeamMember) {
    this.isEditMode = true;
    this.memberForm = { ...member, assignedProjectIds: [...member.assignedProjectIds] };
    this.displayMemberDialog = true;
  }

  deleteMember(id: string) {
    this.confirmationService.confirm({
      message: 'Remove this team member?',
      header: 'Confirm Delete',
      icon: 'pi pi-info-circle',
      accept: async () => {
        this.loading.set(true);
        try {
          await this.projectService.deleteMember(id);
          this.teamMembers.update(list => list.filter(m => m.id !== id));
          this.messageService.add({ severity: 'success', summary: 'Deleted', detail: 'Member removed' });
        } catch (error) {
          this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Could not delete member' });
        } finally {
          this.loading.set(false);
        }
      }
    });
  }

  async saveMember() {
    if (this.memberForm.email && this.memberForm.role) {
      this.loading.set(true);
      try {
        if (this.isEditMode && this.memberForm.id) {
          // UPDATE
          const updated = this.memberForm as TeamMember;
          await this.projectService.updateMember(updated);
          this.teamMembers.update(list => list.map(m => m.id === updated.id ? updated : m));
          this.messageService.add({ severity: 'success', summary: 'Updated', detail: 'Member details updated' });
        } else {
          // CREATE
          const { id, ...newMember } = this.memberForm;
          const payload = {
            email: newMember.email!,
            role: newMember.role!,
            assignedProjectIds: newMember.assignedProjectIds || []
          };
          const docRef = await this.projectService.addMember(payload);
          this.teamMembers.update(list => [...list, { id: docRef.id, ...payload }]);
          this.messageService.add({ severity: 'success', summary: 'Created', detail: 'New Member added' });
        }
        this.displayMemberDialog = false;
      } catch (error) {
        console.error(error);
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'Operation failed' });
      } finally {
        this.loading.set(false);
      }
    }
  }

  getProjectAbbrs(ids: string[]): string {
    if (!ids || ids.length === 0) return '';
    return ids.map(id => {
      const p = this.projects().find(x => x.id === id);
      return p ? p.abbr : '';
    }).filter(x => x).join(', ');
  }
}
import { Injectable, inject } from '@angular/core';
import { 
  Firestore, 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  deleteDoc,
  query,
  getDocs 
} from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Project {
  id?: string;
  name: string;
  abbr: string;
}

export interface TeamMember {
  id?: string;
  email: string;
  role: string;
  assignedProjectIds: string[];
}

@Injectable({
  providedIn: 'root'
})
export class ProjectTeamService {
  private firestore = inject(Firestore);

  // --- PROJECTS ---

  getProjects(): Observable<Project[]> {
    const projectsRef = collection(this.firestore, 'projects');
    const q = query(projectsRef);

    // Fetch once and convert to Observable
    return from(getDocs(q)).pipe(
      map(snapshot => 
        snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Project))
      )
    );
  }

  addProject(project: Project) {
    const projectsRef = collection(this.firestore, 'projects');
    return addDoc(projectsRef, project);
  }

  updateProject(project: Project) {
    const docRef = doc(this.firestore, `projects/${project.id}`);
    return updateDoc(docRef, { ...project });
  }

  deleteProject(id: string) {
    const docRef = doc(this.firestore, `projects/${id}`);
    return deleteDoc(docRef);
  }

  // --- TEAM MEMBERS ---

  getTeamMembers(): Observable<TeamMember[]> {
    const membersRef = collection(this.firestore, 'team_members');
    const q = query(membersRef);

    return from(getDocs(q)).pipe(
      map(snapshot => 
        snapshot.docs.map(d => ({ id: d.id, ...d.data() } as TeamMember))
      )
    );
  }

  addMember(member: TeamMember) {
    const membersRef = collection(this.firestore, 'team_members');
    return addDoc(membersRef, member);
  }

  updateMember(member: TeamMember) {
    const docRef = doc(this.firestore, `team_members/${member.id}`);
    return updateDoc(docRef, { ...member });
  }

  deleteMember(id: string) {
    const docRef = doc(this.firestore, `team_members/${id}`);
    return deleteDoc(docRef);
  }
}
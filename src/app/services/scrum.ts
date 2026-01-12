import { Injectable, inject } from '@angular/core';
import { Firestore, collection, addDoc, query, where, getDocs, Timestamp } from '@angular/fire/firestore';
import { from, Observable, map } from 'rxjs';

export interface DailyTask {
  id?: string;
  userId: string;
  userName: string;
  project: string;
  jiraId?: string;
  description: string;
  status: string;
  targetDate: Date; // Changed to Date object for PrimeNG Picker
  timeSpent: number;
  date: string;
}

@Injectable({ providedIn: 'root' })
export class ScrumService {
  private firestore = inject(Firestore);
  private collectionName = 'daily_logs';

  // 1. Batch Save (For multiple entries)
  saveMultipleTasks(tasks: DailyTask[]) {
    const colRef = collection(this.firestore, this.collectionName);
    const promises = tasks.map(t => {
      // Convert Date object to string before saving if needed, or keep as timestamp
      const payload = { ...t, targetDate: t.targetDate.toISOString() };
      return addDoc(colRef, payload);
    });
    return from(Promise.all(promises));
  }

  // 2. Get Previous Day's Tasks (Incomplete only)
  getPreviousTasks(userId: string, dateStr: string): Observable<DailyTask[]> {
    const colRef = collection(this.firestore, this.collectionName);
    const q = query(
      colRef, 
      where('userId', '==', userId), 
      where('date', '==', dateStr),
      where('status', '!=', 'Done') // Only get incomplete work
    );
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(d => ({ id: d.id, ...d.data() } as DailyTask)))
    );
  }

  // 3. Get History Stats by Jira ID
  getTicketStats(jiraId: string): Observable<any> {
    const colRef = collection(this.firestore, this.collectionName);
    const q = query(colRef, where('jiraId', '==', jiraId));
    
    return from(getDocs(q)).pipe(
      map(snapshot => {
        const logs = snapshot.docs.map(d => d.data());
        if (logs.length === 0) return null;

        const totalHours = logs.reduce((acc, curr: any) => acc + (Number(curr.timeSpent) || 0), 0);
        // Find earliest date
        const dates = logs.map((l: any) => new Date(l.date).getTime());
        const firstDate = new Date(Math.min(...dates));
        const daysOpen = Math.ceil((new Date().getTime() - firstDate.getTime()) / (1000 * 3600 * 24));

        return { totalHours, daysOpen, startDate: firstDate };
      })
    );
  }
  
  // 4. Get Today's Logged Tasks
  getTodayTasks(userId: string, dateStr: string): Observable<DailyTask[]> {
    const colRef = collection(this.firestore, this.collectionName);
    const q = query(colRef, where('userId', '==', userId), where('date', '==', dateStr));
    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(d => ({ id: d.id, ...d.data() } as DailyTask)))
    );
  }
}
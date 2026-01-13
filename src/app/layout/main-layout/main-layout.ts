import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MsalService, MsalBroadcastService, MsalGuardConfiguration } from '@azure/msal-angular';
import { InteractionStatus } from '@azure/msal-browser';
import { filter } from 'rxjs/operators';

// PrimeNG Imports
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { Popover } from 'primeng/popover'; 

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ButtonModule, 
    AvatarModule, 
    Popover
  ],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent implements OnInit {
  private authService = inject(MsalService);
  private msalBroadcastService = inject(MsalBroadcastService); // Inject Broadcast Service
  
  userName = 'User Name';
  userEmail = 'user@example.com';
  userInitials = 'UN';

  ngOnInit() {
    // 1. Try to get the account immediately
    this.updateUserProfile();

    // 2. Listen for login success events (Fixes issue where data is missing on initial redirect)
    this.msalBroadcastService.inProgress$
      .pipe(filter((status: InteractionStatus) => status === InteractionStatus.None))
      .subscribe(() => {
        this.updateUserProfile();
      });
  }

  updateUserProfile() {
    let account = this.authService.instance.getActiveAccount();

    // CHROME FIX: If no active account is found, look for ANY logged-in account
    if (!account) {
      const allAccounts = this.authService.instance.getAllAccounts();
      if (allAccounts.length > 0) {
        this.authService.instance.setActiveAccount(allAccounts[0]);
        account = allAccounts[0];
      }
    }

    if (account) {
      this.userName = account.name || 'User';
      this.userEmail = account.username || '';
      this.userInitials = this.getInitials(this.userName);
    }
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) {
        return parts[0].substring(0, 2).toUpperCase();
    }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  logout() {
    this.authService.logoutRedirect();
  }
}
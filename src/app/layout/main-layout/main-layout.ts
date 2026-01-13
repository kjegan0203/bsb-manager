import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MsalService } from '@azure/msal-angular';

// --- PrimeNG Imports ---
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
// v18+ change: Use Popover instead of OverlayPanel
import { Popover } from 'primeng/popover'; 

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    CommonModule, 
    RouterModule, 
    ButtonModule, 
    AvatarModule, 
    Popover // Added Popover here
  ],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent implements OnInit {
  private authService = inject(MsalService);
  
  userName = 'User Name';
  userEmail = 'user@example.com';
  userInitials = 'UN';

  ngOnInit() {
    const account = this.authService.instance.getActiveAccount();
    if (account) {
      this.userName = account.name || 'User';
      this.userEmail = account.username || ''; // often the email in Azure AD
      this.userInitials = this.getInitials(this.userName);
    }
  }

  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(' ');
    if (parts.length === 1) {
        return parts[0].substring(0, 2).toUpperCase();
    }
    // First letter of first name + First letter of last name
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  logout() {
    this.authService.logoutRedirect();
  }
}
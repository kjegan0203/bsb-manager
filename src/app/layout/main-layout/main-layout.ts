import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MsalService } from '@azure/msal-angular';

// PrimeNG UI Modules
import { DrawerModule } from 'primeng/drawer';
import { ButtonModule } from 'primeng/button';
import { AvatarModule } from 'primeng/avatar';
import { RippleModule } from 'primeng/ripple';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterModule, DrawerModule, ButtonModule, AvatarModule, RippleModule],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.css']
})
export class MainLayoutComponent {
  authService = inject(MsalService);
  
  name = 'Admin';
  mobileDrawerVisible = false;

  constructor() {
    const account = this.authService.instance.getActiveAccount();
    if (account) {
      this.name = account.name || 'User';
    }
  }

  // Close drawer automatically when a link is clicked (UX improvement)
  closeDrawer() {
    this.mobileDrawerVisible = false;
  }

  logout() {
    this.authService.logoutRedirect();
  }
}
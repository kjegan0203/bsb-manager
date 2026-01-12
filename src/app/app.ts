import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ThemeService } from './services/theme';
import { MsalService } from '@azure/msal-angular';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ButtonModule],
  template: `
    <router-outlet></router-outlet>
  `,
  styles: [`
    .theme-floater {
      position: fixed;
      top: 1rem;
      right: 1rem;
      z-index: 9999;
      background: var(--glass-bg);
      backdrop-filter: blur(10px);
      border-radius: 50%;
      padding: 0.25rem;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    }
  `]
})
export class App implements OnInit {
  themeService = inject(ThemeService);
  authService = inject(MsalService);

  ngOnInit() {
    // Initialize MSAL redirect handling
    this.authService.handleRedirectObservable().subscribe();
  }
}

// import { Component, OnInit } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
// import { MsalService, MsalBroadcastService } from '@azure/msal-angular';
// import { filter, takeUntil, Subject } from 'rxjs';
// import { InteractionStatus } from '@azure/msal-browser';

// // @Component({
// //   selector: 'app-root',
// //   imports: [RouterOutlet],
// //   templateUrl: './app.html',
// //   styleUrl: './app.css'
// // })

// @Component({
//   selector: 'app-root',
//   standalone: true,
//   imports: [RouterOutlet],
//   template: `<router-outlet></router-outlet>`
// })
// export class App implements OnInit{
//   // protected readonly title = signal('bsb-manager');

//   private readonly _destroying$ = new Subject<void>();

//   constructor(
//     private authService: MsalService,
//     private msalBroadcastService: MsalBroadcastService
//   ) {}

//   ngOnInit(): void {
//     this.authService.handleRedirectObservable().subscribe();

//     this.msalBroadcastService.inProgress$
//       .pipe(
//         filter((status: InteractionStatus) => status === InteractionStatus.None),
//         takeUntil(this._destroying$)
//       )
//       .subscribe(() => {
//         const accounts = this.authService.instance.getAllAccounts();
//         if (accounts.length > 0 && !this.authService.instance.getActiveAccount()) {
//           this.authService.instance.setActiveAccount(accounts[0]);
//         }
//       });
//   }
// }

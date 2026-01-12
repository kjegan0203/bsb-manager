import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';

// PRIME-NG CONFIG
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';

// FIREBASE
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';

// MSAL (Azure AD)
import { IPublicClientApplication, PublicClientApplication, InteractionType, BrowserCacheLocation } from '@azure/msal-browser';
import { MsalGuard, MsalBroadcastService, MsalService, MsalGuardConfiguration, MSAL_GUARD_CONFIG, MSAL_INSTANCE } from '@azure/msal-angular';

// --- CONFIGURATION OBJECTS ---
const firebaseConfig = {
  apiKey: "AIzaSyDi0NKaMBMjn5pnjh5ED2nbO1L_R95YqJk",
  authDomain: "bsb-manager.firebaseapp.com",
  projectId: "bsb-manager",
  storageBucket: "bsb-manager.firebasestorage.app",
  messagingSenderId: "376701426174",
  appId: "1:376701426174:web:fcbadb841f733a8b8d48af"
};

export function MSALInstanceFactory(): IPublicClientApplication {
  return new PublicClientApplication({
    auth: {
      clientId: '117f5971-7418-49ad-84a6-d114fd4b2c83',
      authority: 'https://login.microsoftonline.com/d581dd21-bd44-44e6-8cfa-faa900f2c0e9',
      redirectUri: 'http://localhost:4200'
    },
    cache: {
      cacheLocation: BrowserCacheLocation.LocalStorage,
      storeAuthStateInCookie: true,
    }
  });
}

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    authRequest: { scopes: ['user.read'] }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(withFetch()),

    // 1. Firebase
    provideFirebaseApp(() => initializeApp(firebaseConfig)),
    provideFirestore(() => getFirestore()),

    // 2. PrimeNG (Aura Theme)
    providePrimeNG({ 
        theme: {
            preset: Aura,
            options: {
                darkModeSelector: '.my-app-dark'
            }
        }
    }),

    // 3. MSAL
    { provide: MSAL_INSTANCE, useFactory: MSALInstanceFactory },
    { provide: MSAL_GUARD_CONFIG, useFactory: MSALGuardConfigFactory },
    MsalService, MsalGuard, MsalBroadcastService
  ]
};
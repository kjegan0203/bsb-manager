import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  isDarkMode = signal<boolean>(false);

  constructor() {
    // Check local storage on load
    const savedTheme = localStorage.getItem('bsb-theme');
    if (savedTheme === 'dark') {
      this.setDarkMode(true);
    }
  }

  toggleTheme() {
    this.setDarkMode(!this.isDarkMode());
  }

  private setDarkMode(isDark: boolean) {
    this.isDarkMode.set(isDark);
    const htmlElement = document.documentElement;
    
    if (isDark) {
      htmlElement.classList.add('my-app-dark');
      localStorage.setItem('bsb-theme', 'dark');
    } else {
      htmlElement.classList.remove('my-app-dark');
      localStorage.setItem('bsb-theme', 'light');
    }
  }
}
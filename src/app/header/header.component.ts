import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {

  showHeader = false;
  menuOpen   = false;
  isDark     = false;
  currentLang: 'en' | 'hi' = 'en';

  private hiddenRoutes = ['/super-admin', '/admin-dashboard'];

  constructor(private router: Router) {
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.checkRoute(event.url);
      this.menuOpen = false;
    });
    this.checkRoute(this.router.url);
  }

  ngOnInit(): void {
    const savedTheme = localStorage.getItem('igp-theme');
    const savedLang  = localStorage.getItem('igp-lang') as 'en' | 'hi';
    if (savedTheme === 'dark') { this.isDark = true; this.applyTheme(); }
    if (savedLang) this.currentLang = savedLang;
  }

  toggleTheme(): void {
    this.isDark = !this.isDark;
    this.applyTheme();
    localStorage.setItem('igp-theme', this.isDark ? 'dark' : 'light');
    window.dispatchEvent(new CustomEvent('igp-theme', { detail: this.isDark }));
  }

  private applyTheme(): void {
    document.body.classList.toggle('dark-theme',  this.isDark);
    document.body.classList.toggle('light-theme', !this.isDark);
  }

  toggleLang(): void {
    this.currentLang = this.currentLang === 'en' ? 'hi' : 'en';
    localStorage.setItem('igp-lang', this.currentLang);
  }

  private checkRoute(url: string): void {
    this.showHeader = !this.hiddenRoutes.some(route => url.includes(route));
  }

  navigate(path: string): void {
    this.router.navigate([path]);
    this.menuOpen = false;
  }

  isActive(path: string): boolean { return this.router.url === path; }
  toggleMenu(): void { this.menuOpen = !this.menuOpen; }

  scrollToSection(sectionId: string): void {
    this.menuOpen = false;
    if (this.router.url !== '/' && this.router.url !== '/home') {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      });
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }
}
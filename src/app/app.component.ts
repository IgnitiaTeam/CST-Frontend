import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { HeaderComponent } from './header/header.component';
import { FooterComponent } from './footer/footer.component';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    HeaderComponent,
    FooterComponent
  ],
  template: `
    <div class="app-wrapper">
      @if (showHeader) {
        <app-header></app-header>
      }
      <main class="main-content" [class.no-header]="!showHeader">
        <router-outlet></router-outlet>
      </main>
      @if (showFooter) {
        <app-footer></app-footer>
      }
    </div>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      display: flex;
      flex-direction: column;
      background: #f1f5f9;
    }

    .main-content {
      flex: 1;
      margin-top: 96px; /* gov-bar (26px) + navbar (70px) */
      width: 100%;
      min-height: calc(100vh - 96px);
      background: #f1f5f9;
    }

    .main-content.no-header {
      margin-top: 0;
      background: #f1f5f9;
    }

    @media (max-width: 768px) {
      .main-content {
        margin-top: 77px; /* gov-bar (22px) + navbar (55px) */
        min-height: calc(100vh - 77px);
      }
    }

    @media (max-width: 480px) {
      .main-content {
        margin-top: 77px;
        min-height: calc(100vh - 77px);
      }
      .main-content.no-header {
        margin-top: 0;
      }
    }
  `]
})
export class AppComponent {
  title = 'planetarium-app';
  showHeader = true;
  showFooter = true;

  constructor(private router: Router) {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        const url: string = event.url;

        // super-admin and staff-login get no layout
        // booking keeps the shared header/footer from app shell only
        if (url.includes('/super-admin') || url.includes('/staff-booking-login') || url.includes('/staff-dashboard')|| url.includes('/admin-dashboard')|| url.includes('/ticket') || url.includes('/failed')) {
          this.showHeader = false;
          this.showFooter = false;
        } else {
          this.showHeader = true;
          this.showFooter = true;
        }
      });
  }
}
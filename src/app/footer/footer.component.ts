import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.css']
})
export class FooterComponent implements OnInit {
  currentYear = new Date().getFullYear();

  stars: { x: number; y: number; delay: number; size: number }[] = [];

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Generate random stars for the footer background
    this.stars = Array.from({ length: 40 }, () => ({
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 4,
      size: Math.random() < 0.7 ? 1 : 2
    }));
  }

  navigate(path: string): void {
    this.router.navigate([path]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollToSection(sectionId: string): void {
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

  openSocialLink(platform: string): void {
    const links: Record<string, string> = {
      facebook:  'https://www.facebook.com/cstup',
      twitter:   'https://twitter.com/cstup',
      instagram: 'https://www.instagram.com/cstup',
      youtube:   'https://www.youtube.com/cstup'
    };
    const url = links[platform.toLowerCase()];
    if (url) window.open(url, '_blank');
  }
}
import { Component, HostListener, OnDestroy, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { Subscription } from 'rxjs';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-navbar',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterLink,
    RouterLinkActive,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss',
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly authService = inject(AuthService);
  private authSub: Subscription | null = null;

  isLoggedIn = false;
  role: string | null = null;
  userPrenom = '';
  userNom = '';
  isScrolled = false;
  mobileMenuOpen = false;

  private scrollListener: (() => void) | null = null;

  ngOnInit(): void {
    this.updateAuthState();
    this.authSub = this.authService.authState$.subscribe(() => this.updateAuthState());
    this.scrollListener = this.onScroll.bind(this);
    window.addEventListener('scroll', this.scrollListener);
    this.onScroll();
  }

  ngOnDestroy(): void {
    if (this.scrollListener) {
      window.removeEventListener('scroll', this.scrollListener);
    }
    if (this.authSub) {
      this.authSub.unsubscribe();
    }
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 10;
  }

  get isClient(): boolean {
    return this.role === 'CLIENT';
  }

  get isProprietaireOrAgence(): boolean {
    return this.role === 'PROPRIETAIRE' || this.role === 'AGENCE';
  }

  get isAdmin(): boolean {
    return this.role === 'ADMIN';
  }

  get userDisplayName(): string {
    if (this.userPrenom && this.userNom) {
      return `${this.userPrenom} ${this.userNom}`;
    }
    return this.userPrenom || this.userNom || 'Utilisateur';
  }

  get roleLabel(): string {
    switch (this.role) {
      case 'CLIENT': return 'Client';
      case 'PROPRIETAIRE': return 'Propriétaire';
      case 'AGENCE': return 'Agence';
      case 'ADMIN': return 'Administrateur';
      default: return '';
    }
  }

  get roleIcon(): string {
    switch (this.role) {
      case 'CLIENT': return 'person';
      case 'PROPRIETAIRE': return 'home';
      case 'AGENCE': return 'apartment';
      case 'ADMIN': return 'admin_panel_settings';
      default: return 'person';
    }
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMobileMenu(): void {
    this.mobileMenuOpen = false;
  }

  logout(): void {
    this.authService.logout();
    this.updateAuthState();
    this.closeMobileMenu();
  }

  private updateAuthState(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.role = this.authService.getRole();
    // Try to extract name from stored token
    const token = this.authService.getToken();
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        this.userPrenom = payload.prenom || '';
        this.userNom = payload.nom || '';
      } catch {
        this.userPrenom = '';
        this.userNom = '';
      }
    }
  }
}

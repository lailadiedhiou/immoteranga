import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { PropertyCardComponent } from '../../shared/components/property-card/property-card.component';
import { PropertyService } from '../../core/services/property.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { AuthService } from '../../core/services/auth.service';
import { DashboardService } from '../../core/services/dashboard.service';
import { Annonce, TypeBien } from '../../shared/models/property.model';
import { StatistiquesPubliques } from '../../shared/models/dashboard.model';

interface PropertyType {
  type: TypeBien;
  label: string;
  icon: string;
  description: string;
}

interface Step {
  number: number;
  title: string;
  description: string;
  icon: string;
}

const PROPERTY_TYPES: PropertyType[] = [
  { type: TypeBien.APPARTEMENT, label: 'Appartement', icon: 'apartment', description: 'Appartements modernes et fonctionnels' },
  { type: TypeBien.MAISON, label: 'Maison', icon: 'home', description: 'Maisons familiales et privées' },
  { type: TypeBien.VILLA, label: 'Villa', icon: 'villa', description: 'Villas de luxe et standing' },
  { type: TypeBien.TERRAIN, label: 'Terrain', icon: 'landscape', description: 'Terrains à bâtir ou agricoles' },
  { type: TypeBien.BUREAU, label: 'Bureau', icon: 'business', description: 'Bureaux et espaces de travail' },
  { type: TypeBien.COMMERCIAL, label: 'Local Commercial', icon: 'storefront', description: 'Locaux commerciaux et boutiques' },
];

const STEPS: Step[] = [
  {
    number: 1,
    title: 'Recherchez',
    description: 'Parcourez notre catalogue de biens immobiliers. Filtrez par ville, type, prix et plus encore.',
    icon: 'search',
  },
  {
    number: 2,
    title: 'Consultez',
    description: 'Découvrez les détails de chaque annonce : photos, prix, superficie et caractéristiques.',
    icon: 'visibility',
  },
  {
    number: 3,
    title: 'Contactez',
    description: 'Prenez rendez-vous ou contactez directement le propriétaire ou l\'agence pour une visite.',
    icon: 'forum',
  },
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
    PropertyCardComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly favoriteService = inject(FavoriteService);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dashboardService = inject(DashboardService);

  /** Chiffres réels du hero ; null tant qu'ils ne sont pas chargés. */
  stats: StatistiquesPubliques | null = null;

  propertyTypes = PROPERTY_TYPES;
  steps = STEPS;
  latestProperties: Annonce[] = [];
  favoritedIds = new Set<number>();
  loadingProperties = false;
  searchVille = '';

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get userRole(): string | null {
    return this.authService.getRole();
  }

  get canPublish(): boolean {
    const role = this.userRole;
    return role === 'PROPRIETAIRE' || role === 'AGENCE';
  }

  get showAuthCta(): boolean {
    return !this.isLoggedIn;
  }

  ngOnInit(): void {
    this.loadStats();
    this.loadLatestProperties();
    if (this.isLoggedIn) {
      this.loadFavorites();
    }
  }

  onSearch(): void {
    if (this.searchVille.trim()) {
      this.router.navigate(['/search'], { queryParams: { ville: this.searchVille.trim() } });
    } else {
      this.router.navigate(['/search']);
    }
  }

  onSearchType(type: TypeBien): void {
    this.router.navigate(['/search'], { queryParams: { typeBien: type } });
  }

  isFavorited(propertyId: number): boolean {
    return this.favoritedIds.has(propertyId);
  }

  onToggleFavorite(propertyId: number): void {
    if (!this.isLoggedIn) {
      this.snackBar.open('Connectez-vous pour ajouter aux favoris', 'Fermer', { duration: 3000 });
      return;
    }

    if (this.favoritedIds.has(propertyId)) {
      this.favoritedIds.delete(propertyId);
      this.favoriteService.removeFavorite(propertyId).subscribe({
        next: () => {
          this.snackBar.open('Retiré des favoris', 'Fermer', { duration: 2000 });
        },
        error: () => {
          this.favoritedIds.add(propertyId);
          this.snackBar.open('Erreur lors du retrait des favoris', 'Fermer', { duration: 3000 });
        },
      });
    } else {
      this.favoritedIds.add(propertyId);
      this.favoriteService.addFavorite(propertyId).subscribe({
        next: () => {
          this.snackBar.open('Ajouté aux favoris', 'Fermer', { duration: 2000 });
        },
        error: () => {
          this.favoritedIds.delete(propertyId);
          this.snackBar.open('Erreur lors de l\'ajout aux favoris', 'Fermer', { duration: 3000 });
        },
      });
    }
  }

  private loadStats(): void {
    this.dashboardService.getStatistiquesPubliques().subscribe({
      next: (stats) => (this.stats = stats),
      error: () => (this.stats = null),
    });
  }

  private loadFavorites(): void {
    this.favoriteService.getFavorites().subscribe({
      next: (favorites) => {
        this.favoritedIds = new Set((favorites || []).map(f => f.annonce?.id || f.annonceId));
      },
      error: () => {
        this.favoritedIds = new Set();
      },
    });
  }

  private loadLatestProperties(): void {
    this.loadingProperties = true;
    this.propertyService.getValidatedProperties({ size: 6, sort: 'dateCreation,desc' }).subscribe({
      next: (page) => {
        this.latestProperties = page.content;
        this.loadingProperties = false;
      },
      error: () => {
        this.latestProperties = [];
        this.loadingProperties = false;
      },
    });
  }
}

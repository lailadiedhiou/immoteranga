import { Component, OnInit, OnDestroy, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { SearchFiltersComponent, SearchFilters } from '../../shared/components/search-filters/search-filters.component';
import { PropertyCardComponent } from '../../shared/components/property-card/property-card.component';
import { PropertyService } from '../../core/services/property.service';
import { FavoriteService } from '../../core/services/favorite.service';
import { AuthService } from '../../core/services/auth.service';
import { Annonce } from '../../shared/models/property.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-search',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
    SearchFiltersComponent,
    PropertyCardComponent,
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);
  private readonly favoriteService = inject(FavoriteService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  properties: Annonce[] = [];
  totalResults = 0;
  currentPage = 0;
  totalPages = 0;
  loading = false;
  favoritedIds: Set<number> = new Set();

  private routeSub?: Subscription;
  private queryParamsSub?: Subscription;

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get hasActiveFilters(): boolean {
    return !!this.currentFilters && (
      !!this.currentFilters.typeBien ||
      !!this.currentFilters.typeOperation ||
      !!this.currentFilters.ville ||
      this.currentFilters.prixMin !== null ||
      this.currentFilters.prixMax !== null ||
      this.currentFilters.superficieMin !== null ||
      this.currentFilters.superficieMax !== null ||
      this.currentFilters.nombrePieces !== null ||
      !!this.currentFilters.tri
    );
  }

  get resultText(): string {
    if (this.loading) return 'Recherche en cours...';
    if (this.totalResults === 0) return '';
    if (this.totalResults === 1) return '1 résultat trouvé';
    return `${this.totalResults} résultats trouvés`;
  }

  currentFilters: SearchFilters | null = null;
  skeletonItems = Array(6).fill(0);

  ngOnInit(): void {
    // Load favorites if logged in
    if (this.isLoggedIn) {
      this.loadFavoriteStatuses();
    }

    // Subscribe to query params for initial filters
    this.queryParamsSub = this.route.queryParams.subscribe(params => {
      const initialFilters: SearchFilters = {
        typeBien: params['typeBien'] || '',
        typeOperation: params['typeOperation'] || '',
        ville: params['ville'] || '',
        prixMin: params['prixMin'] ? Number(params['prixMin']) : null,
        prixMax: params['prixMax'] ? Number(params['prixMax']) : null,
        superficieMin: params['superficieMin'] ? Number(params['superficieMin']) : null,
        superficieMax: params['superficieMax'] ? Number(params['superficieMax']) : null,
        nombrePieces: params['nombrePieces'] ? Number(params['nombrePieces']) : null,
        tri: params['tri'] || 'dateDesc',
      };

      // Check if there are any active filters in params
      const hasParams = Object.values(params).some(v => v !== undefined && v !== '');
      if (hasParams) {
        this.applyFilters(initialFilters);
      } else {
        this.loadProperties();
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.queryParamsSub?.unsubscribe();
  }

  onSearch(filters: SearchFilters): void {
    this.applyFilters(filters);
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

  onPageChange(page: number): void {
    if (page < 0 || page >= this.totalPages || page === this.currentPage) return;
    this.currentPage = page;
    this.loadProperties();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  private applyFilters(filters: SearchFilters): void {
    this.currentFilters = filters;
    this.currentPage = 0;
    this.loadProperties();
  }

  private loadProperties(): void {
    this.loading = true;

    let apiParams: Record<string, string | number | boolean> = {
      page: this.currentPage,
      size: 12,
    };

    if (this.currentFilters) {
      const f = this.currentFilters;
      if (f.typeBien) apiParams['typeBien'] = f.typeBien;
      if (f.typeOperation) apiParams['typeOperation'] = f.typeOperation;
      if (f.ville) apiParams['ville'] = f.ville;
      if (f.prixMin !== null) apiParams['prixMin'] = f.prixMin;
      if (f.prixMax !== null) apiParams['prixMax'] = f.prixMax;
      if (f.superficieMin !== null) apiParams['superficieMin'] = f.superficieMin;
      if (f.superficieMax !== null) apiParams['superficieMax'] = f.superficieMax;
      if (f.nombrePieces !== null) apiParams['nombrePieces'] = f.nombrePieces;

      // Map tri to backend sort parameter
      switch (f.tri) {
        case 'prixAsc':
          apiParams['sort'] = 'prix,asc';
          break;
        case 'prixDesc':
          apiParams['sort'] = 'prix,desc';
          break;
        case 'superficieDesc':
          apiParams['sort'] = 'surface,desc';
          break;
        case 'dateDesc':
        default:
          apiParams['sort'] = 'dateCreation,desc';
          break;
      }
    }

    // Use search endpoint if there are active filters, otherwise get all validated
    const obs$ = this.hasActiveFilters
      ? this.propertyService.searchProperties(apiParams)
      : this.propertyService.getValidatedProperties(apiParams);

    obs$.subscribe({
      next: (page) => {
        this.properties = page.content;
        this.totalResults = page.totalElements;
        this.totalPages = page.totalPages;
        this.currentPage = page.number;
        this.loading = false;
      },
      error: () => {
        this.properties = [];
        this.totalResults = 0;
        this.totalPages = 0;
        this.loading = false;
      },
    });
  }

  private loadFavoriteStatuses(): void {
    this.favoriteService.getFavorites().subscribe({
      next: (favorites) => {
        this.favoritedIds = new Set((favorites || []).map(f => f.annonce?.id ?? f.annonceId));
      },
      error: () => {
        this.favoritedIds = new Set();
      },
    });
  }
}

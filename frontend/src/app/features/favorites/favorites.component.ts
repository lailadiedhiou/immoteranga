import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { PropertyCardComponent } from '../../shared/components/property-card/property-card.component';
import { FavoriteService } from '../../core/services/favorite.service';
import { Favori } from '../../shared/models/favorite.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-favorites',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
    PropertyCardComponent,
  ],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss',
})
export class FavoritesComponent implements OnInit {
  private readonly favoriteService = inject(FavoriteService);
  private readonly snackBar = inject(MatSnackBar);

  favorites: Favori[] = [];
  loading = false;
  removingId: number | null = null;
  skeletonItems = Array(6).fill(0);

  get isEmpty(): boolean {
    return !this.loading && this.favorites.length === 0;
  }

  ngOnInit(): void {
    this.loadFavorites();
  }

  onToggleFavorite(propertyId: number): void {
    const fav = this.favorites.find(f => (f.annonce?.id ?? f.annonceId) === propertyId);
    if (!fav) return;

    this.removingId = fav.id;
    // L'API supprime un favori à partir de l'id de l'annonce (DELETE /favoris/{annonceId})
    this.favoriteService.removeFavorite(propertyId).subscribe({
      next: () => {
        this.favorites = this.favorites.filter(f => f.id !== fav.id);
        this.removingId = null;
        this.snackBar.open('Retiré des favoris', 'Fermer', { duration: 3000 });
      },
      error: () => {
        this.removingId = null;
        this.snackBar.open('Erreur lors du retrait', 'Fermer', { duration: 3000 });
      },
    });
  }

  private loadFavorites(): void {
    this.loading = true;
    this.favoriteService.getFavorites().subscribe({
      next: (data) => {
        this.favorites = data;
        this.loading = false;
      },
      error: () => {
        this.favorites = [];
        this.loading = false;
      },
    });
  }
}

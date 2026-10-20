import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Favori } from '../../shared/models/favorite.model';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {

  private api = inject(ApiService);

  getFavorites(): Observable<Favori[]> {
    return this.api.get<Favori[]>('/favoris');
  }

  addFavorite(annonceId: number): Observable<Favori> {
    return this.api.post<Favori>(`/favoris?annonceId=${annonceId}`, { annonceId });
  }

  removeFavorite(id: number): Observable<void> {
    return this.api.delete<void>(`/favoris/${id}`);
  }

  isFavorite(annonceId: number): Observable<boolean> {
    return this.api.get<boolean>(`/favoris/check/${annonceId}`);
  }
}
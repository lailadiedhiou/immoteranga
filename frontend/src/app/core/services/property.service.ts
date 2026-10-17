import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ApiService } from './api.service';
import { Annonce, AnnonceRequest } from '../../shared/models/property.model';
import { PageResponse } from '../../shared/models/page.model';

@Injectable({
  providedIn: 'root'
})
export class PropertyService {

  private api = inject(ApiService);

  getValidatedProperties(params?: Record<string, string | number | boolean>): Observable<PageResponse<Annonce>> {
    return this.api.get<any>('/annonces/public', params).pipe(
      map((res) => {
        if (Array.isArray(res)) {
          return { content: res, totalElements: res.length, totalPages: 1, size: res.length, number: 0 } as PageResponse<Annonce>;
        }
        return res as PageResponse<Annonce>;
      })
    );
  }

  getPropertyById(id: number): Observable<Annonce> {
    return this.api.get<Annonce>(`/annonces/public/${id}`);
  }

  searchProperties(params?: Record<string, string | number | boolean>): Observable<PageResponse<Annonce>> {
    return this.api.get<any>('/annonces/public/search', params).pipe(
      map((res) => Array.isArray(res) ? { content: res, totalElements: res.length, totalPages: 1, size: res.length, number: 0 } as PageResponse<Annonce> : res as PageResponse<Annonce>)
    );
  }

  getMyProperties(params?: Record<string, string | number | boolean>): Observable<PageResponse<Annonce>> {
    return this.api.get<any>('/annonces/mes-annonces', params).pipe(
      map((res) => Array.isArray(res) ? { content: res, totalElements: res.length, totalPages: 1, size: res.length, number: 0 } as PageResponse<Annonce> : res as PageResponse<Annonce>)
    );
  }

  createProperty(data: AnnonceRequest): Observable<Annonce> {
    return this.api.post<Annonce>('/annonces', data);
  }

  updateProperty(id: number, data: Partial<AnnonceRequest>): Observable<Annonce> {
    return this.api.put<Annonce>(`/annonces/${id}`, data);
  }

  deleteProperty(id: number): Observable<void> {
    return this.api.delete<void>(`/annonces/${id}`);
  }

  getPendingProperties(params?: Record<string, string | number | boolean>): Observable<PageResponse<Annonce>> {
    return this.api.get<any>('/annonces/admin/en-attente', params).pipe(
      map((res) => Array.isArray(res) ? { content: res, totalElements: res.length, totalPages: 1, size: res.length, number: 0 } as PageResponse<Annonce> : res as PageResponse<Annonce>)
    );
  }

  validateProperty(id: number): Observable<Annonce> {
    return this.api.put<Annonce>(`/annonces/${id}/valider`, {});
  }

  rejectProperty(id: number): Observable<Annonce> {
    return this.api.put<Annonce>(`/annonces/${id}/rejeter`, {});
  }
}

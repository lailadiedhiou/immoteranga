import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { CategorieBien } from '../../shared/models/category.model';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {

  private api = inject(ApiService);

  getCategories(): Observable<CategorieBien[]> {
    return this.api.get<CategorieBien[]>('/categories');
  }

  createCategory(data: { nom: string; description?: string; icon?: string }): Observable<CategorieBien> {
    return this.api.post<CategorieBien>('/categories', data);
  }

  updateCategory(id: number, data: { nom: string; description?: string; icon?: string }): Observable<CategorieBien> {
    return this.api.put<CategorieBien>(`/categories/${id}`, data);
  }

  deleteCategory(id: number): Observable<void> {
    return this.api.delete<void>(`/categories/${id}`);
  }
}
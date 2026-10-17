import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Utilisateur } from '../../shared/models/user.model';

@Injectable({
  providedIn: 'root'
})
export class UserService {

  private api = inject(ApiService);

  getAllUsers(params?: Record<string, string | number | boolean>): Observable<Utilisateur[]> {
    return this.api.get<Utilisateur[]>('/utilisateurs', params);
  }

  getUserById(id: number): Observable<Utilisateur> {
    return this.api.get<Utilisateur>(`/utilisateurs/${id}`);
  }

  updateUser(id: number, data: Partial<Utilisateur>): Observable<Utilisateur> {
    return this.api.put<Utilisateur>(`/utilisateurs/${id}`, data);
  }

  changePassword(id: number, data: { ancienMotDePasse: string; nouveauMotDePasse: string }): Observable<void> {
    return this.api.put<void>(`/utilisateurs/${id}/password`, data);
  }

  deleteUser(id: number): Observable<void> {
    return this.api.delete<void>(`/utilisateurs/${id}`);
  }

  getUsersByRole(role: string): Observable<Utilisateur[]> {
    return this.api.get<Utilisateur[]>(`/utilisateurs/role/${role}`);
  }

  toggleActive(id: number): Observable<Utilisateur> {
    return this.api.put<Utilisateur>(`/utilisateurs/${id}/toggle-actif`, {});
  }
}
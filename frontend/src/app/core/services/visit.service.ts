import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { DemandeVisite, DemandeVisiteRequest } from '../../shared/models/visit.model';

@Injectable({
  providedIn: 'root'
})
export class VisitService {

  private api = inject(ApiService);

  requestVisit(data: DemandeVisiteRequest): Observable<DemandeVisite> {
    return this.api.post<DemandeVisite>('/visites', data);
  }

  getMyRequests(): Observable<DemandeVisite[]> {
    return this.api.get<DemandeVisite[]>('/visites/mes-demandes');
  }

  getMyAnnonceVisits(): Observable<DemandeVisite[]> {
    return this.api.get<DemandeVisite[]>('/visites/mes-annonces/visites');
  }

  acceptVisit(id: number): Observable<DemandeVisite> {
    return this.api.put<DemandeVisite>(`/visites/${id}/accepter`, {});
  }

  refuseVisit(id: number): Observable<DemandeVisite> {
    return this.api.put<DemandeVisite>(`/visites/${id}/refuser`, {});
  }

  getAnnonceVisits(annonceId: number): Observable<DemandeVisite[]> {
    return this.api.get<DemandeVisite[]>(`/visites/annonce/${annonceId}`);
  }
}
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Signalement, SignalementRequest } from '../../shared/models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private api = inject(ApiService);

  createReport(data: SignalementRequest): Observable<Signalement> {
    return this.api.post<Signalement>('/signalements', data);
  }

  getMyReports(): Observable<Signalement[]> {
    return this.api.get<Signalement[]>('/signalements/mes-signalements');
  }

  getReports(): Observable<Signalement[]> {
    return this.api.get<Signalement[]>('/signalements');
  }

  treatReport(id: number): Observable<Signalement> {
    return this.api.put<Signalement>(`/signalements/${id}/traiter`, {});
  }
}
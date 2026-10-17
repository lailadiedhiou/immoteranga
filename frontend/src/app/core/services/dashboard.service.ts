import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { DashboardAdmin, DashboardProprietaire } from '../../shared/models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private api = inject(ApiService);

  getAdminDashboard(): Observable<DashboardAdmin> {
    return this.api.get<DashboardAdmin>('/dashboard/admin');
  }

  getProprietaireDashboard(): Observable<DashboardProprietaire> {
    return this.api.get<DashboardProprietaire>('/dashboard/proprietaire');
  }
}
import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DashboardService } from '../../../core/services/dashboard.service';
import { DashboardAdmin } from '../../../shared/models';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';

interface StatCard {
  label: string;
  value: number;
  icon: string;
  color: string;
  bgColor: string;
  link: string;
}

interface SecondaryStat {
  label: string;
  value: number;
  icon: string;
  link: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatProgressSpinnerModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './admin-dashboard.component.html',
  styleUrl: './admin-dashboard.component.scss',
})
export class AdminDashboardComponent implements OnInit {
  private readonly dashboardService = inject(DashboardService);

  dashboard!: DashboardAdmin;
  loading = true;
  error = '';

  primaryStats: StatCard[] = [];
  secondaryStats: SecondaryStat[] = [];

  ngOnInit(): void {
    this.loadDashboard();
  }

  private loadDashboard(): void {
    this.loading = true;
    this.dashboardService.getAdminDashboard().subscribe({
      next: (data) => {
        this.dashboard = data;
        this.buildStats();
        this.loading = false;
      },
      error: (err: Error) => {
        this.error = err.message;
        this.loading = false;
      },
    });
  }

  private buildStats(): void {
    this.primaryStats = [
      {
        label: 'Total Utilisateurs',
        value: this.dashboard.totalUtilisateurs ?? 0,
        icon: 'people',
        color: 'var(--color-primary)',
        bgColor: 'rgba(26, 115, 232, 0.1)',
        link: '/admin/users',
      },
      {
        label: 'Total Annonces',
        value: this.dashboard.totalAnnonces ?? 0,
        icon: 'apartment',
        color: 'var(--color-success)',
        bgColor: 'rgba(52, 168, 83, 0.1)',
        link: '/admin/moderation',
      },
      {
        label: 'Annonces en Attente',
        value: this.dashboard.annoncesEnAttente ?? 0,
        icon: 'schedule',
        color: 'var(--color-warning)',
        bgColor: 'rgba(251, 188, 4, 0.1)',
        link: '/admin/moderation',
      },
      {
        label: 'Signalements',
        value: this.dashboard.totalSignalements ?? 0,
        icon: 'report_problem',
        color: 'var(--color-danger)',
        bgColor: 'rgba(234, 67, 53, 0.1)',
        link: '/admin/reports',
      },
    ];

    const roleMap = this.extractRoleCounts();
    this.secondaryStats = [
      {
        label: 'Clients',
        value: this.dashboard.totalClients ?? roleMap.get('CLIENT') ?? 0,
        icon: 'person',
        link: '/admin/users?role=CLIENT',
      },
      {
        label: 'Propriétaires',
        value: this.dashboard.totalProprietaires ?? roleMap.get('PROPRIETAIRE') ?? 0,
        icon: 'home',
        link: '/admin/users?role=PROPRIETAIRE',
      },
      {
        label: 'Agences',
        value: this.dashboard.totalAgences ?? roleMap.get('AGENCE') ?? 0,
        icon: 'business',
        link: '/admin/users?role=AGENCE',
      },
    ];
  }

  private extractRoleCounts(): Map<string, number> {
    const map = new Map<string, number>();
    this.dashboard.utilisateursParRole?.forEach((item) => {
      map.set(item.role, item.count);
    });
    return map;
  }
}

import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { VisitService } from '../../core/services/visit.service';
import { AuthService } from '../../core/services/auth.service';
import { DemandeVisite, StatutVisite } from '../../shared/models/visit.model';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-visits',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './visits.component.html',
  styleUrl: './visits.component.scss',
})
export class VisitsComponent implements OnInit {
  private readonly visitService = inject(VisitService);
  private readonly authService = inject(AuthService);
  private readonly snackBar = inject(MatSnackBar);

  visits: DemandeVisite[] = [];
  loading = false;
  actionLoadingId: number | null = null;
  skeletonItems = Array(4).fill(0);

  StatutVisite = StatutVisite;

  get isOwner(): boolean {
    const role = this.authService.getRole();
    return role === 'PROPRIETAIRE' || role === 'AGENCE';
  }

  get isEmpty(): boolean {
    return !this.loading && this.visits.length === 0;
  }

  ngOnInit(): void {
    this.loadVisits();
  }

  getStatusBadgeClass(statut: StatutVisite): string {
    switch (statut) {
      case StatutVisite.EN_ATTENTE:
        return 'badge badge-warning';
      case StatutVisite.ACCEPTEE:
        return 'badge badge-success';
      case StatutVisite.REFUSEE:
        return 'badge badge-danger';
      case StatutVisite.TERMINEE:
        return 'badge badge-info';
      case StatutVisite.ANNULEE:
        return 'badge badge-secondary';
      default:
        return 'badge';
    }
  }

  getStatusLabel(statut: StatutVisite): string {
    switch (statut) {
      case StatutVisite.EN_ATTENTE:
        return 'En attente';
      case StatutVisite.ACCEPTEE:
        return 'Acceptée';
      case StatutVisite.REFUSEE:
        return 'Refusée';
      case StatutVisite.TERMINEE:
        return 'Terminée';
      case StatutVisite.ANNULEE:
        return 'Annulée';
      default:
        return statut;
    }
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  getRequesterName(visit: DemandeVisite): string {
    if (visit.clientNom) {
      return visit.clientNom;
    }
    if (visit.demandeur) {
      return `${visit.demandeur.prenom} ${visit.demandeur.nom}`;
    }
    return 'Client';
  }

  getPropertyTitle(visit: DemandeVisite): string {
    return visit.annonce?.titre || visit.annonceTitre || `Annonce #${visit.annonceId}`;
  }

  getPropertyPhoto(visit: DemandeVisite): string {
    if (visit.annonce?.photos && visit.annonce.photos.length > 0) {
      const sorted = [...visit.annonce.photos].sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
      return sorted[0].url;
    }
    return '';
  }

  getPropertyPrice(visit: DemandeVisite): string {
    if (!visit.annonce) return '';
    return new Intl.NumberFormat('fr-FR').format(visit.annonce.prix) + ' FCFA';
  }

  onAccept(visit: DemandeVisite): void {
    this.actionLoadingId = visit.id;
    this.visitService.acceptVisit(visit.id).subscribe({
      next: () => {
        visit.statut = StatutVisite.ACCEPTEE;
        this.actionLoadingId = null;
        this.snackBar.open('Visite acceptée', 'Fermer', { duration: 3000 });
      },
      error: () => {
        this.actionLoadingId = null;
        this.snackBar.open('Erreur lors de l\'acceptation', 'Fermer', { duration: 3000 });
      },
    });
  }

  onRefuse(visit: DemandeVisite): void {
    this.actionLoadingId = visit.id;
    this.visitService.refuseVisit(visit.id).subscribe({
      next: () => {
        visit.statut = StatutVisite.REFUSEE;
        this.actionLoadingId = null;
        this.snackBar.open('Visite refusée', 'Fermer', { duration: 3000 });
      },
      error: () => {
        this.actionLoadingId = null;
        this.snackBar.open('Erreur lors du refus', 'Fermer', { duration: 3000 });
      },
    });
  }

  private loadVisits(): void {
    this.loading = true;
    const obs$ = this.isOwner
      ? this.visitService.getMyAnnonceVisits()
      : this.visitService.getMyRequests();

    obs$.subscribe({
      next: (data) => {
        this.visits = data;
        this.loading = false;
      },
      error: () => {
        this.visits = [];
        this.loading = false;
      },
    });
  }
}

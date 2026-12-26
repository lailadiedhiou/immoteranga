import { Component, OnInit, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReportService } from '../../../core/services/report.service';
import { Signalement, MotifSignalement, StatutSignalement } from '../../../shared/models';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

const STATUT_FILTERS = [
  { value: 'Tous', label: 'Tous les statuts' },
  { value: 'EN_ATTENTE', label: 'En attente' },
  { value: 'TRAITE', label: 'Traité' },
  { value: 'IGNORE', label: 'Ignoré' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-reports',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './admin-reports.component.html',
  styleUrl: './admin-reports.component.scss',
})
export class AdminReportsComponent implements OnInit, OnDestroy {
  private readonly reportService = inject(ReportService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  reports: Signalement[] = [];
  filteredReports: Signalement[] = [];
  loading = true;
  error = '';
  selectedStatut = 'Tous';
  statutFilters = STATUT_FILTERS;

  private subscription = new Subscription();

  ngOnInit(): void {
    this.loadReports();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadReports(): void {
    this.loading = true;
    this.error = '';
    this.subscription.add(
      this.reportService.getReports().subscribe({
        next: (data) => {
          this.reports = data;
          this.applyFilter();
          this.loading = false;
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      })
    );
  }

  onStatutChange(): void {
    this.applyFilter();
  }

  treatReport(report: Signalement): void {
    const dialogData: ConfirmDialogData = {
      title: 'Traiter le signalement',
      message: `Marquer ce signalement comme traité ? L'utilisateur sera notifié.`,
      type: 'info',
      confirmText: 'Marquer comme traité',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.reportService.treatReport(report.id).subscribe({
            next: () => {
              this.snackBar.open('Signalement marqué comme traité.', 'Fermer', { duration: 3000 });
              this.loadReports();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  getMotifLabel(motif: MotifSignalement): string {
    const labels: Record<MotifSignalement, string> = {
      [MotifSignalement.ANNONCE_SUSPECTE]: 'Annonce suspecte',
      [MotifSignalement.INFORMATIONS_INCORRECTES]: 'Informations incorrectes',
      [MotifSignalement.BIEN_INDISPONIBLE]: 'Bien indisponible',
      [MotifSignalement.CONTENU_INAPPROPRIE]: 'Contenu inapproprié',
      [MotifSignalement.FRAUDE]: 'Fraude',
      [MotifSignalement.DOUBLON]: 'Doublon',
      [MotifSignalement.INFO_FAUSSE]: 'Informations fausses',
      [MotifSignalement.PHOTOS_MENSONGERES]: 'Photos mensongères',
      [MotifSignalement.PRIX_IRREALISTE]: 'Prix irréaliste',
      [MotifSignalement.AUTRE]: 'Autre',
    };
    return labels[motif] || motif;
  }

  getStatutBadgeClass(statut: StatutSignalement): string {
    switch (statut) {
      case StatutSignalement.EN_ATTENTE: return 'badge badge-warning';
      case StatutSignalement.TRAITE: return 'badge badge-success';
      case StatutSignalement.IGNORE: return 'badge badge-info';
      default: return 'badge badge-primary';
    }
  }

  getStatutLabel(statut: StatutSignalement): string {
    switch (statut) {
      case StatutSignalement.EN_ATTENTE: return 'En attente';
      case StatutSignalement.TRAITE: return 'Traité';
      case StatutSignalement.IGNORE: return 'Ignoré';
      default: return statut;
    }
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  get canTreat(): boolean {
    return this.selectedStatut === 'EN_ATTENTE' || this.selectedStatut === 'Tous';
  }

  private applyFilter(): void {
    if (this.selectedStatut === 'Tous') {
      this.filteredReports = [...this.reports];
    } else {
      this.filteredReports = this.reports.filter(
        (r) => r.statut === this.selectedStatut
      );
    }
  }
}

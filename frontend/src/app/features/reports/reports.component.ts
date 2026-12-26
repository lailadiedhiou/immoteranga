import { Component, OnInit, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ReportService } from '../../core/services/report.service';
import { PropertyService } from '../../core/services/property.service';
import { Signalement, MotifSignalement, Annonce, StatutSignalement } from '../../shared/models';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

const MOTIF_OPTIONS: { value: MotifSignalement; label: string }[] = [
  { value: MotifSignalement.ANNONCE_SUSPECTE, label: 'Annonce suspecte' },
  { value: MotifSignalement.INFORMATIONS_INCORRECTES, label: 'Informations incorrectes' },
  { value: MotifSignalement.BIEN_INDISPONIBLE, label: 'Bien indisponible' },
  { value: MotifSignalement.CONTENU_INAPPROPRIE, label: 'Contenu inapproprié' },
  { value: MotifSignalement.FRAUDE, label: 'Fraude' },
  { value: MotifSignalement.DOUBLON, label: 'Doublon' },
  { value: MotifSignalement.INFO_FAUSSE, label: 'Informations fausses' },
  { value: MotifSignalement.PHOTOS_MENSONGERES, label: 'Photos mensongères' },
  { value: MotifSignalement.PRIX_IRREALISTE, label: 'Prix irréaliste' },
  { value: MotifSignalement.AUTRE, label: 'Autre' },
];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './reports.component.html',
  styleUrl: './reports.component.scss',
})
export class ReportsComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly reportService = inject(ReportService);
  private readonly propertyService = inject(PropertyService);
  private readonly snackBar = inject(MatSnackBar);

  reportForm!: FormGroup;
  properties: Annonce[] = [];
  reports: Signalement[] = [];
  motifOptions = MOTIF_OPTIONS;
  loading = true;
  historyLoading = true;
  historyError = '';
  submitting = false;
  error = '';

  private subscription = new Subscription();

  ngOnInit(): void {
    this.initForm();
    this.loadData();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private initForm(): void {
    this.reportForm = this.fb.group({
      annonceId: ['', Validators.required],
      motif: ['', Validators.required],
      description: ['', [Validators.required, Validators.minLength(10)]],
    });
  }

  private loadData(): void {
    this.loading = true;
    this.subscription.add(
      this.propertyService.getValidatedProperties({ size: 100 }).subscribe({
        next: (page) => {
          this.properties = page.content;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      })
    );

    this.loadHistory();
  }

  private loadHistory(): void {
    this.historyLoading = true;
    this.historyError = '';
    this.subscription.add(
      this.reportService.getMyReports().subscribe({
        next: (data) => {
          this.reports = data;
          this.historyLoading = false;
        },
        error: (err: Error) => {
          this.reports = [];
          this.historyError = err.message || 'Impossible de charger l’historique des signalements.';
          this.historyLoading = false;
        },
      })
    );
  }

  submitReport(): void {
    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      return;
    }

    this.submitting = true;
    this.subscription.add(
      this.reportService.createReport(this.reportForm.value).subscribe({
        next: () => {
          this.snackBar.open('Signalement envoyé avec succès.', 'Fermer', { duration: 3000 });
          this.reportForm.reset();
          this.submitting = false;
          this.loadHistory();
        },
        error: (err: Error) => {
          this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
          this.submitting = false;
        },
      })
    );
  }

  getMotifLabel(motif: MotifSignalement): string {
    return this.motifOptions.find((m) => m.value === motif)?.label || motif;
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
}

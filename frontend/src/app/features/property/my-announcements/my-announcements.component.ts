import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { PropertyService } from '../../../core/services/property.service';
import { Annonce, TypeBien, TypeOperation, StatutValidation } from '../../../shared/models/property.model';

interface StatutFilter {
  key: string;
  label: string;
}

const STATUT_FILTERS: StatutFilter[] = [
  { key: 'all', label: 'Toutes' },
  { key: StatutValidation.EN_ATTENTE, label: 'En attente' },
  { key: StatutValidation.VALIDEE, label: 'Validées' },
  { key: StatutValidation.REJETEE, label: 'Rejetées' },
];

const TYPE_BIEN_LABELS: Record<string, string> = {
  [TypeBien.APPARTEMENT]: 'Appartement',
  [TypeBien.MAISON]: 'Maison',
  [TypeBien.VILLA]: 'Villa',
  [TypeBien.TERRAIN]: 'Terrain',
  [TypeBien.COMMERCIAL]: 'Commercial',
  [TypeBien.BUREAU]: 'Bureau',
  [TypeBien.STUDIO]: 'Studio',
  [TypeBien.AUTRE]: 'Autre',
};

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-my-announcements',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './my-announcements.component.html',
  styleUrl: './my-announcements.component.scss',
})
export class MyAnnouncementsComponent implements OnInit {
  private readonly propertyService = inject(PropertyService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  allProperties: Annonce[] = [];
  filteredProperties: Annonce[] = [];
  loading = false;
  deletingId: number | null = null;
  skeletonItems = Array(4).fill(0);

  activeFilter = 'all';
  statutFilters = STATUT_FILTERS;
  TypeBien = TypeBien;
  TypeOperation = TypeOperation;
  StatutValidation = StatutValidation;

  get stats(): { total: number; actives: number; enAttente: number } {
    const total = this.allProperties.length;
    const actives = this.allProperties.filter(p => p.statutValidation === StatutValidation.VALIDEE).length;
    const enAttente = this.allProperties.filter(p => p.statutValidation === StatutValidation.EN_ATTENTE).length;
    return { total, actives, enAttente };
  }

  get isEmpty(): boolean {
    return !this.loading && this.filteredProperties.length === 0;
  }

  ngOnInit(): void {
    this.loadProperties();
  }

  setFilter(key: string): void {
    this.activeFilter = key;
    this.applyFilter();
  }

  getStatusBadgeClass(statut: StatutValidation): string {
    switch (statut) {
      case StatutValidation.EN_ATTENTE:
        return 'badge badge-warning';
      case StatutValidation.VALIDEE:
        return 'badge badge-success';
      case StatutValidation.REJETEE:
        return 'badge badge-danger';
      default:
        return 'badge';
    }
  }

  getStatusLabel(statut: StatutValidation): string {
    switch (statut) {
      case StatutValidation.EN_ATTENTE:
        return 'En attente';
      case StatutValidation.VALIDEE:
        return 'Validée';
      case StatutValidation.REJETEE:
        return 'Rejetée';
      default:
        return statut;
    }
  }

  getTypeBienLabel(type: TypeBien): string {
    return TYPE_BIEN_LABELS[type] || type;
  }

  getOperationLabel(op: TypeOperation): string {
    return op === TypeOperation.VENTE ? 'Vente' : 'Location';
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }

  getMainPhoto(property: Annonce): string {
    if (property.photos && property.photos.length > 0) {
      const sorted = [...property.photos].sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
      return sorted[0].url;
    }
    return '';
  }

  onDelete(property: Annonce): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      data: {
        title: 'Supprimer l\'annonce',
        message: `Êtes-vous sûr de vouloir supprimer « ${property.titre} » ? Cette action est irréversible.`,
        confirmText: 'Supprimer',
        cancelText: 'Annuler',
        type: 'danger',
      },
    });

    dialogRef.afterClosed().subscribe(confirmed => {
      if (!confirmed) return;

      this.deletingId = property.id;
      this.propertyService.deleteProperty(property.id).subscribe({
        next: () => {
          this.allProperties = this.allProperties.filter(p => p.id !== property.id);
          this.applyFilter();
          this.deletingId = null;
          this.snackBar.open('Annonce supprimée', 'Fermer', { duration: 3000 });
        },
        error: () => {
          this.deletingId = null;
          this.snackBar.open('Erreur lors de la suppression', 'Fermer', { duration: 3000 });
        },
      });
    });
  }

  private applyFilter(): void {
    if (this.activeFilter === 'all') {
      this.filteredProperties = [...this.allProperties];
    } else {
      this.filteredProperties = this.allProperties.filter(p => p.statutValidation === this.activeFilter);
    }
  }

  private loadProperties(): void {
    this.loading = true;
    this.propertyService.getMyProperties().subscribe({
      next: (page) => {
        this.allProperties = page.content;
        this.applyFilter();
        this.loading = false;
      },
      error: () => {
        this.allProperties = [];
        this.filteredProperties = [];
        this.loading = false;
      },
    });
  }
}

import { Component, OnInit, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PropertyService } from '../../../core/services/property.service';
import { Annonce, TypeBien, TypeOperation } from '../../../shared/models';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-moderation',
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
  templateUrl: './admin-moderation.component.html',
  styleUrl: './admin-moderation.component.scss',
})
export class AdminModerationComponent implements OnInit, OnDestroy {
  private readonly propertyService = inject(PropertyService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  annonces: Annonce[] = [];
  loading = true;
  error = '';
  rejectReason = '';
  rejectingId: number | null = null;

  private subscription = new Subscription();

  ngOnInit(): void {
    this.loadPendingProperties();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadPendingProperties(): void {
    this.loading = true;
    this.error = '';
    this.subscription.add(
      this.propertyService.getPendingProperties({ size: 100 }).subscribe({
        next: (page) => {
          this.annonces = page.content;
          this.loading = false;
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      })
    );
  }

  validateProperty(annonce: Annonce): void {
    const dialogData: ConfirmDialogData = {
      title: 'Valider l\'annonce',
      message: `Voulez-vous valider l\'annonce "${annonce.titre}" ? Elle sera visible par les utilisateurs.`,
      type: 'info',
      confirmText: 'Valider',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.propertyService.validateProperty(annonce.id).subscribe({
            next: () => {
              this.snackBar.open('Annonce validée avec succès.', 'Fermer', { duration: 3000 });
              this.loadPendingProperties();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  openRejectDialog(annonce: Annonce): void {
    this.rejectingId = annonce.id;
    this.rejectReason = '';
  }

  cancelReject(): void {
    this.rejectingId = null;
    this.rejectReason = '';
  }

  confirmReject(): void {
    if (!this.rejectingId) return;

    const dialogData: ConfirmDialogData = {
      title: 'Rejeter l\'annonce',
      message: `Voulez-vous rejeter cette annonce ? Le propriétaire sera notifié.`,
      type: 'danger',
      confirmText: 'Rejeter',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.propertyService.rejectProperty(this.rejectingId!).subscribe({
            next: () => {
              this.snackBar.open('Annonce rejetée.', 'Fermer', { duration: 3000 });
              this.rejectingId = null;
              this.rejectReason = '';
              this.loadPendingProperties();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      } else {
        this.rejectingId = null;
        this.rejectReason = '';
      }
    });
  }

  getTypeBienLabel(type: TypeBien): string {
    const labels: Record<TypeBien, string> = {
      [TypeBien.APPARTEMENT]: 'Appartement',
      [TypeBien.MAISON]: 'Maison',
      [TypeBien.VILLA]: 'Villa',
      [TypeBien.TERRAIN]: 'Terrain',
      [TypeBien.COMMERCIAL]: 'Commercial',
      [TypeBien.BUREAU]: 'Bureau',
      [TypeBien.STUDIO]: 'Studio',
      [TypeBien.AUTRE]: 'Autre',
    };
    return labels[type] || type;
  }

  getOperationLabel(op: TypeOperation): string {
    return op === TypeOperation.VENTE ? 'Vente' : 'Location';
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  formatPrice(price: number): string {
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  }

  getThumbnail(annonce: Annonce): string {
    if (annonce.photos?.length > 0 && annonce.photos[0].url) {
      return annonce.photos[0].url;
    }
    return '';
  }
}

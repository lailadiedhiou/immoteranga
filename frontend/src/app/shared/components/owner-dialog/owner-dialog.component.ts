import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
    changeDetection: ChangeDetectionStrategy.Eager,
    selector: 'app-owner-dialog',
    standalone: true,
    imports: [MatDialogModule, MatIconModule, MatButtonModule],
    template: `
    <div class="owner-dialog">
      <div class="owner-dialog__header">
        <mat-icon>account_circle</mat-icon>
        <h2 mat-dialog-title>{{ data.prenom }} {{ data.nom }}</h2>
      </div>
      <mat-dialog-content>
        <div class="owner-dialog__info">
          <mat-icon>email</mat-icon>
          <span>{{ data.email }}</span>
        </div>
        @if (data.telephone) {
          <div class="owner-dialog__info">
            <mat-icon>phone</mat-icon>
            <span>{{ data.telephone }}</span>
          </div>
        }
        @if (data.nomAgence) {
          <div class="owner-dialog__info">
            <mat-icon>business</mat-icon>
            <span>{{ data.nomAgence }}</span>
          </div>
        }
        @if (data.adresse) {
          <div class="owner-dialog__info">
            <mat-icon>location_on</mat-icon>
            <span>{{ data.adresse }}</span>
          </div>
        }
        <div class="owner-dialog__role">
          <span class="badge badge-primary">{{ data.role }}</span>
        </div>
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button mat-dialog-close>Fermer</button>
      </mat-dialog-actions>
    </div>
  `,
    styles: [`
    .owner-dialog__header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .owner-dialog__info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem 0;
    }
    .owner-dialog__role {
      margin-top: 1rem;
    }
    mat-icon {
      color: var(--color-primary);
    }
  `]
})
export class OwnerDialogComponent {
    data: any = inject(MAT_DIALOG_DATA);
}
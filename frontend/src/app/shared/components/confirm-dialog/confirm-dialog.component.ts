import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
 type?: 'danger' | 'warning' | 'info';
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
  ],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent {
  title = 'Confirmation';
  message = '';
  confirmText = 'Confirmer';
  cancelText = 'Annuler';
  type: 'danger' | 'warning' | 'info' = 'danger';

  get icon(): string {
    switch (this.type) {
      case 'danger':
        return 'warning';
      case 'warning':
        return 'help_outline';
      case 'info':
        return 'info';
      default:
        return 'help_outline';
    }
  }

  get iconColor(): string {
    switch (this.type) {
      case 'danger':
        return 'var(--color-danger)';
      case 'warning':
        return 'var(--color-warning)';
      case 'info':
        return 'var(--color-info)';
      default:
        return 'var(--color-primary)';
    }
  }

  get confirmBtnClass(): string {
    switch (this.type) {
      case 'danger':
        return 'btn btn-danger';
      case 'warning':
        return 'btn btn-secondary';
      case 'info':
        return 'btn btn-primary';
      default:
        return 'btn btn-primary';
    }
  }

  constructor(
    private dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data: ConfirmDialogData,
  ) {
    if (data) {
      this.title = data.title || this.title;
      this.message = data.message || this.message;
      this.confirmText = data.confirmText || this.confirmText;
      this.cancelText = data.cancelText || this.cancelText;
      this.type = data.type || this.type;
    }
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}

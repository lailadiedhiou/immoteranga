import { Component, OnInit, inject, OnDestroy, Inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CategoryService } from '../../../core/services/category.service';
import { CategorieBien } from '../../../shared/models';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

export interface CategoryDialogData {
  title: string;
  category?: CategorieBien;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-category-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>
      <div class="form-group">
        <label class="form-label">Nom *</label>
        <input class="form-control" [(ngModel)]="nom" placeholder="Nom de la catégorie" />
      </div>
      <div class="form-group">
        <label class="form-label">Description</label>
        <textarea class="form-control form-textarea" [(ngModel)]="description" placeholder="Description de la catégorie" rows="3"></textarea>
      </div>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button class="btn btn-outline-secondary" (click)="dialogRef.close()">Annuler</button>
      <button class="btn btn-primary" (click)="onSave()" [disabled]="!nom.trim()">Enregistrer</button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 { font-size: 1.25rem; margin-bottom: 1.25rem; }
    mat-dialog-content { min-width: 360px; }
    mat-dialog-actions { padding-top: 1rem; gap: 0.5rem; }
  `],
})
export class CategoryDialogComponent {
  nom = '';
  description = '';

  constructor(
    public dialogRef: MatDialogRef<CategoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CategoryDialogData,
  ) {
    if (data.category) {
      this.nom = data.category.nom;
      this.description = data.category.description || '';
    }
  }

  onSave(): void {
    this.dialogRef.close({ nom: this.nom.trim(), description: this.description.trim() || undefined });
  }
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-categories',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './admin-categories.component.html',
  styleUrl: './admin-categories.component.scss',
})
export class AdminCategoriesComponent implements OnInit, OnDestroy {
  private readonly categoryService = inject(CategoryService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);

  categories: CategorieBien[] = [];
  loading = true;
  error = '';

  private subscription = new Subscription();

  ngOnInit(): void {
    this.loadCategories();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadCategories(): void {
    this.loading = true;
    this.error = '';
    this.subscription.add(
      this.categoryService.getCategories().subscribe({
        next: (data) => {
          this.categories = data;
          this.loading = false;
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      })
    );
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      data: { title: 'Nouvelle catégorie' },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.subscription.add(
          this.categoryService.createCategory(result).subscribe({
            next: () => {
              this.snackBar.open('Catégorie créée avec succès.', 'Fermer', { duration: 3000 });
              this.loadCategories();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  openEditDialog(category: CategorieBien): void {
    const dialogRef = this.dialog.open(CategoryDialogComponent, {
      data: { title: 'Modifier la catégorie', category },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.subscription.add(
          this.categoryService.updateCategory(category.id, result).subscribe({
            next: () => {
              this.snackBar.open('Catégorie modifiée avec succès.', 'Fermer', { duration: 3000 });
              this.loadCategories();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  deleteCategory(category: CategorieBien): void {
    const dialogData: ConfirmDialogData = {
      title: 'Supprimer la catégorie',
      message: `Êtes-vous sûr de vouloir supprimer la catégorie "${category.nom}" ? Les annonces liées ne seront pas supprimées.`,
      type: 'danger',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.categoryService.deleteCategory(category.id).subscribe({
            next: () => {
              this.snackBar.open('Catégorie supprimée.', 'Fermer', { duration: 3000 });
              this.loadCategories();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }
}

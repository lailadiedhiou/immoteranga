import { Component, OnInit, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { UserService } from '../../../core/services/user.service';
import { Utilisateur } from '../../../shared/models';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

const ROLES = ['Tous', 'CLIENT', 'PROPRIETAIRE', 'AGENCE', 'ADMIN'];

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin-users',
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
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss',
})
export class AdminUsersComponent implements OnInit, OnDestroy {
  private readonly userService = inject(UserService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly route = inject(ActivatedRoute);

  users: Utilisateur[] = [];
  filteredUsers: Utilisateur[] = [];
  loading = true;
  error = '';
  searchQuery = '';
  selectedRole = 'Tous';
  roles = ROLES;

  // Pagination
  page = 0;
  pageSize = 10;
  totalPages = 0;

  private subscription = new Subscription();

  ngOnInit(): void {
    // Check if role query param is set
    this.route.queryParams.subscribe((params) => {
      if (params['role']) {
        this.selectedRole = params['role'];
      }
    });
    this.loadUsers();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = '';
    this.subscription.add(
      this.userService.getAllUsers().subscribe({
        next: (data) => {
          this.users = data;
          this.applyFilters();
          this.loading = false;
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      })
    );
  }

  onSearch(): void {
    this.page = 0;
    this.applyFilters();
  }

  onRoleChange(): void {
    this.page = 0;
    this.applyFilters();
  }

  onPageChange(newPage: number): void {
    this.page = newPage;
    this.applyFilters();
  }

  toggleActive(user: Utilisateur): void {
    const action = user.actif ? 'désactiver' : 'activer';
    const dialogData: ConfirmDialogData = {
      title: user.actif ? 'Désactiver l\'utilisateur' : 'Activer l\'utilisateur',
      message: `Voulez-vous vraiment ${action} l\'utilisateur ${user.prenom} ${user.nom} ?`,
      type: 'warning',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.userService.toggleActive(user.id).subscribe({
            next: () => {
              this.snackBar.open(`Utilisateur ${action} avec succès.`, 'Fermer', { duration: 3000 });
              this.loadUsers();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  deleteUser(user: Utilisateur): void {
    const dialogData: ConfirmDialogData = {
      title: 'Supprimer l\'utilisateur',
      message: `Êtes-vous sûr de vouloir supprimer définitivement l\'utilisateur ${user.prenom} ${user.nom} ? Cette action est irréversible.`,
      type: 'danger',
    };

    const dialogRef = this.dialog.open(ConfirmDialogComponent, { data: dialogData });
    dialogRef.afterClosed().subscribe((confirmed) => {
      if (confirmed) {
        this.subscription.add(
          this.userService.deleteUser(user.id).subscribe({
            next: () => {
              this.snackBar.open('Utilisateur supprimé avec succès.', 'Fermer', { duration: 3000 });
              this.loadUsers();
            },
            error: (err: Error) => {
              this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
            },
          })
        );
      }
    });
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'ADMIN': return 'badge badge-danger';
      case 'AGENCE': return 'badge badge-secondary';
      case 'PROPRIETAIRE': return 'badge badge-info';
      case 'CLIENT': return 'badge badge-primary';
      default: return 'badge badge-primary';
    }
  }

  getRoleLabel(role: string): string {
    switch (role) {
      case 'ADMIN': return 'Admin';
      case 'AGENCE': return 'Agence';
      case 'PROPRIETAIRE': return 'Propriétaire';
      case 'CLIENT': return 'Client';
      default: return role;
    }
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  get pagedUsers(): Utilisateur[] {
    const start = this.page * this.pageSize;
    return this.filteredUsers.slice(start, start + this.pageSize);
  }

  get paginationRange(): number[] {
    const pages: number[] = [];
    for (let i = 0; i < this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  private applyFilters(): void {
    let result = [...this.users];

    // Role filter
    if (this.selectedRole !== 'Tous') {
      result = result.filter((u) => u.role === this.selectedRole);
    }

    // Search filter
    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase().trim();
      result = result.filter(
        (u) =>
          u.nom.toLowerCase().includes(q) ||
          u.prenom.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }

    this.filteredUsers = result;
    this.totalPages = Math.ceil(result.length / this.pageSize);
  }
}

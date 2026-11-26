import { Component, OnInit, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { Utilisateur } from '../../shared/models';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { Subscription } from 'rxjs';

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly snackBar = inject(MatSnackBar);

  user!: Utilisateur;
  loading = true;
  saving = false;
  changingPassword = false;
  error = '';

  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  private subscription = new Subscription();

  get isAgence(): boolean {
    return this.user?.role === 'AGENCE';
  }

  get userNomAgence(): string {
    return (this.user as any)?.nomAgence || '';
  }

  get roleLabel(): string {
    switch (this.user?.role) {
      case 'ADMIN': return 'Administrateur';
      case 'AGENCE': return 'Agence';
      case 'PROPRIETAIRE': return 'Propriétaire';
      case 'CLIENT': return 'Client';
      default: return this.user?.role || '';
    }
  }

  ngOnInit(): void {
    this.initForms();
    this.loadUser();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private initForms(): void {
    this.profileForm = this.fb.group({
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      adresse: [''],
      nomAgence: [''],
    });

    this.passwordForm = this.fb.group({
      ancienMotDePasse: ['', Validators.required],
      nouveauMotDePasse: ['', [Validators.required, Validators.minLength(6)]],
      confirmMotDePasse: ['', Validators.required],
    });
  }

  private loadUser(): void {
    this.loading = true;
    this.subscription.add(
      this.authService.getCurrentUser().subscribe({
        next: (data) => {
          this.user = data;
          this.patchProfileForm();
          this.loading = false;
        },
        error: (err: Error) => {
          this.error = err.message;
          this.loading = false;
        },
      })
    );
  }

  private patchProfileForm(): void {
    this.profileForm.patchValue({
      prenom: this.user.prenom || '',
      nom: this.user.nom || '',
      email: this.user.email || '',
      telephone: this.user.telephone || '',
      adresse: this.user.adresse || '',
      nomAgence: this.userNomAgence,
    });
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const { nomAgence, ...rest } = this.profileForm.value;
    const payload = { ...rest };
    if (this.isAgence) {
      (payload as any).nomAgence = nomAgence;
    }

    this.subscription.add(
      this.userService.updateUser(this.user.id, payload).subscribe({
        next: () => {
          this.snackBar.open('Profil mis à jour avec succès.', 'Fermer', { duration: 3000 });
          this.saving = false;
          this.loadUser();
        },
        error: (err: Error) => {
          this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
          this.saving = false;
        },
      })
    );
  }

  changePassword(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    const { ancienMotDePasse, nouveauMotDePasse, confirmMotDePasse } = this.passwordForm.value;

    if (nouveauMotDePasse !== confirmMotDePasse) {
      this.snackBar.open('Les mots de passe ne correspondent pas.', 'Fermer', { duration: 5000 });
      return;
    }

    this.changingPassword = true;
    this.subscription.add(
      this.userService.changePassword(this.user.id, { ancienMotDePasse, nouveauMotDePasse }).subscribe({
        next: () => {
          this.snackBar.open('Mot de passe modifié avec succès.', 'Fermer', { duration: 3000 });
          this.passwordForm.reset();
          this.changingPassword = false;
        },
        error: (err: Error) => {
          this.snackBar.open(err.message, 'Fermer', { duration: 5000 });
          this.changingPassword = false;
        },
      })
    );
  }

  formatDate(dateStr?: string): string {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' });
  }
}

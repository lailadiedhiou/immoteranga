import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../../core/services/auth.service';

/** Custom validator: password match */
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const motDePasse = control.get('motDePasse')?.value;
  const confirmation = control.get('confirmationMotDePasse')?.value;
  if (motDePasse && confirmation && motDePasse !== confirmation) {
    return { passwordMismatch: true };
  }
  return null;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
})
export class RegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  registerForm: FormGroup = this.fb.group(
    {
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      nom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      telephone: ['', [Validators.pattern(/^[+]?[0-9\s\-]{8,15}$/)]],
      motDePasse: ['', [Validators.required, Validators.minLength(8)]],
      confirmationMotDePasse: ['', [Validators.required]],
      role: ['CLIENT', [Validators.required]],
      adresse: [''],
      nomAgence: [''],
    },
    { validators: passwordMatchValidator }
  );

  errorMessage = '';
  successMessage = '';
  loading = false;
  hidePassword = true;
  hideConfirmPassword = true;

  roles = [
    { value: 'CLIENT', label: 'Client' },
    { value: 'PROPRIETAIRE', label: 'Propriétaire' },
    { value: 'AGENCE', label: 'Agence immobilière' },
  ];

  get prenom() { return this.registerForm.get('prenom')!; }
  get nom() { return this.registerForm.get('nom')!; }
  get email() { return this.registerForm.get('email')!; }
  get telephone() { return this.registerForm.get('telephone')!; }
  get motDePasse() { return this.registerForm.get('motDePasse')!; }
  get confirmationMotDePasse() { return this.registerForm.get('confirmationMotDePasse')!; }
  get role() { return this.registerForm.get('role')!; }
  get adresse() { return this.registerForm.get('adresse')!; }
  get nomAgence() { return this.registerForm.get('nomAgence')!; }

  get isAgence(): boolean {
    return this.registerForm.get('role')?.value === 'AGENCE';
  }

  get passwordMismatch(): boolean {
    return this.registerForm.hasError('passwordMismatch') && this.confirmationMotDePasse.touched;
  }

  onSubmit(): void {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';
    this.loading = true;

    const { confirmationMotDePasse, adresse, nomAgence, ...payload } = this.registerForm.value;

    const request = {
      ...payload,
      ...(adresse ? { adresse } : {}),
    };

    const registerPayload: any = {
      email: request.email,
      motDePasse: request.motDePasse,
      prenom: request.prenom,
      nom: request.nom,
      role: request.role,
    };
    if (request.telephone) {
      registerPayload['telephone'] = request.telephone;
    }
    if (adresse) {
      registerPayload['adresse'] = adresse;
    }
    if (this.isAgence && nomAgence) {
      registerPayload['nomAgence'] = nomAgence;
    }

    this.authService.register(registerPayload).subscribe({
      next: () => {
        this.successMessage = 'Inscription réussie ! Vous pouvez maintenant vous connecter.';
        this.loading = false;
        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 2000);
      },
      error: (err: Error) => {
        this.errorMessage = err.message;
        this.loading = false;
      },
    });
  }
}

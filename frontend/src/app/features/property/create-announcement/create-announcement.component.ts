import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, AbstractControl, ValidationErrors, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule, Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
import { PropertyService } from '../../../core/services/property.service';
import { Annonce, AnnonceRequest, TypeBien, TypeOperation, Photo } from '../../../shared/models/property.model';

const TYPE_BIEN_OPTIONS: { value: TypeBien; label: string }[] = [
  { value: TypeBien.APPARTEMENT, label: 'Appartement' },
  { value: TypeBien.MAISON, label: 'Maison' },
  { value: TypeBien.VILLA, label: 'Villa' },
  { value: TypeBien.TERRAIN, label: 'Terrain' },
  { value: TypeBien.COMMERCIAL, label: 'Commercial' },
  { value: TypeBien.BUREAU, label: 'Bureau' },
  { value: TypeBien.STUDIO, label: 'Studio' },
  { value: TypeBien.AUTRE, label: 'Autre' },
];

const TYPE_OPERATION_OPTIONS: { value: TypeOperation; label: string }[] = [
  { value: TypeOperation.VENTE, label: 'Vente' },
  { value: TypeOperation.LOCATION, label: 'Location' },
];

function coordinatesValidator(control: AbstractControl): ValidationErrors | null {
  const latitude = control.get('latitude')?.value;
  const longitude = control.get('longitude')?.value;
  return (latitude == null) === (longitude == null) ? null : { coordinatesIncomplete: true };
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-create-announcement',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './create-announcement.component.html',
  styleUrl: './create-announcement.component.scss',
})
export class CreateAnnouncementComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly propertyService = inject(PropertyService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  form!: FormGroup;
  submitting = false;
  loadingProperty = false;
  isEditMode = false;
  editId: number | null = null;
  existingPhotos: Photo[] = [];
  newPhotoUrl = '';

  typeBienOptions = TYPE_BIEN_OPTIONS;
  typeOperationOptions = TYPE_OPERATION_OPTIONS;

  get pageTitle(): string {
    return this.isEditMode ? 'Modifier l\'annonce' : 'Créer une annonce';
  }

  get submitLabel(): string {
    return this.isEditMode ? 'Enregistrer les modifications' : 'Publier l\'annonce';
  }

  ngOnInit(): void {
    this.initForm();

    // Check for :id route param to enter edit mode
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.editId = Number(id);
      this.loadProperty(this.editId);
    }
  }

  // Convenience getters for template
  get f() {
    return this.form.controls;
  }

  onAddPhotoUrl(): void {
    const url = this.newPhotoUrl.trim();
    if (!url) return;

    this.existingPhotos.push({
      url,
      ordre: this.existingPhotos.length,
    });
    this.newPhotoUrl = '';
  }

  onRemovePhoto(index: number): void {
    this.existingPhotos.splice(index, 1);
    // Re-order
    this.existingPhotos.forEach((p, i) => p.ordre = i);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.markAllTouched();
      this.snackBar.open('Veuillez corriger les erreurs du formulaire', 'Fermer', { duration: 4000 });
      return;
    }

    this.submitting = true;

    const payload: AnnonceRequest = {
      titre: this.form.value.titre,
      description: this.form.value.description,
      typeBien: this.form.value.typeBien,
      typeOperation: this.form.value.typeOperation,
      prix: Number(this.form.value.prix),
      surface: Number(this.form.value.surface),
      nombreChambres: this.form.value.nombreChambres ? Number(this.form.value.nombreChambres) : undefined,
      nombreSallesDeBain: this.form.value.nombreSallesDeBain ? Number(this.form.value.nombreSallesDeBain) : undefined,
      ville: this.form.value.ville,
      quartier: this.form.value.quartier,
      adresse: this.form.value.adresse,
      latitude: this.form.value.latitude ? Number(this.form.value.latitude) : undefined,
      longitude: this.form.value.longitude ? Number(this.form.value.longitude) : undefined,
      photos: this.existingPhotos.length > 0 ? this.existingPhotos : undefined,
    };

    const obs$ = this.isEditMode && this.editId
      ? this.propertyService.updateProperty(this.editId, payload)
      : this.propertyService.createProperty(payload);

    obs$.subscribe({
      next: () => {
        this.submitting = false;
        this.snackBar.open(
          this.isEditMode ? 'Annonce modifiée avec succès' : 'Annonce créée avec succès',
          'Fermer',
          { duration: 3000 },
        );
        this.router.navigate(['/my-announcements']);
      },
      error: () => {
        this.submitting = false;
        this.snackBar.open('Erreur lors de l\'enregistrement. Veuillez réessayer.', 'Fermer', { duration: 4000 });
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/my-announcements']);
  }

  getError(controlName: string, errorKey: string): boolean {
    const c = this.form.get(controlName);
    return !!(c && c.hasError(errorKey) && c.touched);
  }

  private initForm(): void {
    this.form = this.fb.group({
      titre: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(150)]],
      description: ['', [Validators.required, Validators.minLength(20), Validators.maxLength(2000)]],
      typeBien: ['', [Validators.required]],
      typeOperation: ['', [Validators.required]],
      prix: [null, [Validators.required, Validators.min(0)]],
      surface: [null, [Validators.required, Validators.min(1)]],
      nombrePieces: [null, [Validators.min(1)]],
      nombreChambres: [null, [Validators.min(0)]],
      ville: ['', [Validators.required, Validators.minLength(2)]],
      quartier: [''],
      adresse: ['', [Validators.required, Validators.minLength(5)]],
      latitude: [null, [Validators.min(-90), Validators.max(90)]],
      longitude: [null, [Validators.min(-180), Validators.max(180)]],
      nombreSallesDeBain: [null, [Validators.min(0)]],
    }, { validators: coordinatesValidator });
  }

  private loadProperty(id: number): void {
    this.loadingProperty = true;
    this.propertyService.getPropertyById(id).subscribe({
      next: (property: Annonce) => {
        this.form.patchValue({
          titre: property.titre,
          description: property.description,
          typeBien: property.typeBien,
          typeOperation: property.typeOperation,
          prix: property.prix,
          surface: property.surface,
          nombrePieces: (property as any).nombrePieces || null,
          nombreChambres: property.nombreChambres || null,
          nombreSallesDeBain: property.nombreSallesDeBain || null,
          ville: property.ville,
          quartier: (property as any).quartier || '',
          adresse: property.adresse,
          latitude: property.latitude ?? null,
          longitude: property.longitude ?? null,
        });
        this.existingPhotos = [...(property.photos || [])];
        this.loadingProperty = false;
      },
      error: () => {
        this.loadingProperty = false;
        this.snackBar.open('Impossible de charger l\'annonce', 'Fermer', { duration: 4000 });
        this.router.navigate(['/my-announcements']);
      },
    });
  }

  private markAllTouched(): void {
    Object.values(this.form.controls).forEach(c => c.markAsTouched());
  }
}

import { Component, OnInit, OnDestroy, inject, ChangeDetectorRef, ChangeDetectionStrategy, ElementRef, ViewChild } from '@angular/core';
import L from 'leaflet';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { PropertyService } from '../../../core/services/property.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { VisitService } from '../../../core/services/visit.service';
import { ReportService } from '../../../core/services/report.service';
import { AuthService } from '../../../core/services/auth.service';
import {
  Annonce, TypeBien, TypeOperation, Disponibilite, Photo
} from '../../../shared/models/property.model';
import { DemandeVisite, DemandeVisiteRequest, StatutVisite } from '../../../shared/models/visit.model';
import { MotifSignalement } from '../../../shared/models/report.model';
import { OwnerDialogComponent } from '../../../shared/components/owner-dialog/owner-dialog.component';
import { NavbarComponent } from '../../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../../shared/components/footer/footer.component';
// Icône Leaflet par défaut (les chemins relatifs du package ne sont pas servis par Angular)
const MAP_MARKER_ICON = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface TypeBienLabel {
  value: TypeBien;
  label: string;
}

const TYPE_BIEN_LABELS: TypeBienLabel[] = [
  { value: TypeBien.APPARTEMENT, label: 'Appartement' },
  { value: TypeBien.MAISON, label: 'Maison' },
  { value: TypeBien.VILLA, label: 'Villa' },
  { value: TypeBien.TERRAIN, label: 'Terrain' },
  { value: TypeBien.COMMERCIAL, label: 'Commercial' },
  { value: TypeBien.BUREAU, label: 'Bureau' },
  { value: TypeBien.STUDIO, label: 'Studio' },
  { value: TypeBien.AUTRE, label: 'Autre' },
];

const MOTIF_LABELS: Record<MotifSignalement, string> = {
  [MotifSignalement.ANNONCE_SUSPECTE]: 'Annonce suspecte',
  [MotifSignalement.INFORMATIONS_INCORRECTES]: 'Informations incorrectes',
  [MotifSignalement.BIEN_INDISPONIBLE]: 'Bien indisponible',
  [MotifSignalement.CONTENU_INAPPROPRIE]: 'Contenu inapproprié',
  [MotifSignalement.FRAUDE]: 'Fraude',
  [MotifSignalement.DOUBLON]: 'Doublon',
  [MotifSignalement.INFO_FAUSSE]: 'Informations fausses',
  [MotifSignalement.PHOTOS_MENSONGERES]: 'Photos mensongères',
  [MotifSignalement.PRIX_IRREALISTE]: 'Prix irréaliste',
  [MotifSignalement.AUTRE]: 'Autre',
};

const STATUT_VISITE_LABELS: Record<StatutVisite, string> = {
  [StatutVisite.EN_ATTENTE]: 'En attente',
  [StatutVisite.ACCEPTEE]: 'Acceptée',
  [StatutVisite.REFUSEE]: 'Refusée',
  [StatutVisite.ANNULEE]: 'Annulée',
  [StatutVisite.TERMINEE]: 'Terminée',
};

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-property-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDialogModule,
    MatSnackBarModule,
    NavbarComponent,
    FooterComponent,
  ],
  templateUrl: './property-detail.component.html',
  styleUrl: './property-detail.component.scss',
})
export class PropertyDetailComponent implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly propertyService = inject(PropertyService);
  private readonly favoriteService = inject(FavoriteService);
  private readonly visitService = inject(VisitService);
  private readonly reportService = inject(ReportService);
  private readonly authService = inject(AuthService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly fb = inject(FormBuilder);
  private readonly cdr = inject(ChangeDetectorRef);

  property!: Annonce;
  propertyId = 0;
  loading = true;
  isFavorited = false;
  favoriteLoading = false;

  // Photo gallery
  selectedPhotoIndex = 0;

  // Visit
  visitRequests: DemandeVisite[] = [];
  showVisitForm = false;
  visitForm = this.fb.group({
    dateVisite: ['', Validators.required],
    heureVisite: ['', Validators.required],
    message: [''],
  });

  // Report
  showReportForm = false;
  reportForm = this.fb.group({
    motif: ['', Validators.required],
    description: [''],
  });

  motifOptions = [
    MotifSignalement.ANNONCE_SUSPECTE,
    MotifSignalement.INFORMATIONS_INCORRECTES,
    MotifSignalement.BIEN_INDISPONIBLE,
    MotifSignalement.CONTENU_INAPPROPRIE,
    MotifSignalement.AUTRE,
  ].map(m => ({
    value: m,
    label: MOTIF_LABELS[m],
  }));

  private routeSub?: Subscription;
  private map: L.Map | null = null;

  /**
   * Le conteneur de la carte est dans un *ngIf : le setter est appelé quand il
   * apparaît (annonce chargée) ou disparaît (rechargement, autre annonce).
   */
  @ViewChild('propertyMap')
  set mapContainer(el: ElementRef<HTMLElement> | undefined) {
    this.destroyMap();
    if (el) {
      this.initMap(el.nativeElement);
    }
  }

  TypeOperation = TypeOperation;
  Disponibilite = Disponibilite;
  StatutVisite = StatutVisite;

  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  get isClient(): boolean {
    return this.authService.getRole() === 'CLIENT';
  }

  get formattedPrice(): string {
    if (!this.property) return '';
    return new Intl.NumberFormat('fr-FR').format(this.property.prix) + ' FCFA';
  }

  get typeBienLabel(): string {
    if (!this.property) return '';
    const found = TYPE_BIEN_LABELS.find(t => t.value === this.property.typeBien);
    return found ? found.label : this.property.typeBien;
  }

  get operationLabel(): string {
    if (!this.property) return '';
    return this.property.typeOperation === TypeOperation.VENTE ? 'À vendre' : 'À louer';
  }

  get operationBadgeClass(): string {
    return this.property?.typeOperation === TypeOperation.VENTE
      ? 'badge badge-primary'
      : 'badge badge-secondary';
  }

  get disponibiliteBadgeClass(): string {
    switch (this.property?.disponibilite) {
      case Disponibilite.DISPONIBLE:
        return 'badge badge-success';
      case Disponibilite.LOUE:
        return 'badge badge-warning';
      case Disponibilite.VENDU:
        return 'badge badge-danger';
      default:
        return 'badge';
    }
  }

  get disponibiliteLabel(): string {
    switch (this.property?.disponibilite) {
      case Disponibilite.DISPONIBLE:
        return 'Disponible';
      case Disponibilite.LOUE:
        return 'Loué';
      case Disponibilite.VENDU:
        return 'Vendu';
      default:
        return this.property?.disponibilite || '';
    }
  }

  get sortedPhotos(): Photo[] {
    if (!this.property?.photos?.length) return [];
    return [...this.property.photos].sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
  }

  get mainPhoto(): string {
    const photos = this.sortedPhotos;
    if (photos.length > 0) return photos[0].url;
    return '';
  }

  get ownerName(): string {
    return this.property?.utilisateurNom || this.property?.proprietaireNom || 'Propriétaire';
  }

  get ownerRole(): string {
    switch (this.property?.utilisateurRole) {
      case 'AGENCE':
        return 'Agence';
      case 'PROPRIETAIRE':
        return 'Propriétaire';
      default:
        return '';
    }
  }

  get hasCoordinates(): boolean {
    return !!(this.property?.latitude && this.property?.longitude);
  }

  statutVisiteLabel(statut: StatutVisite): string {
    return STATUT_VISITE_LABELS[statut] || statut;
  }

  statutVisiteBadgeClass(statut: StatutVisite): string {
    switch (statut) {
      case StatutVisite.ACCEPTEE:
        return 'badge badge-success';
      case StatutVisite.REFUSEE:
      case StatutVisite.ANNULEE:
        return 'badge badge-danger';
      case StatutVisite.TERMINEE:
        return 'badge badge-info';
      case StatutVisite.EN_ATTENTE:
      default:
        return 'badge badge-warning';
    }
  }

  showOwnerInfo(): void {
    if (!this.property) return;

    const p = this.property;
    const ownerData = {
      prenom: p.utilisateurPrenom || '',
      // Si le prénom manque, on retombe sur le nom complet pour ne pas afficher un titre vide
      nom: p.utilisateurPrenom ? (p.utilisateurNomFamille || '') : this.ownerName,
      email: p.utilisateurEmail || 'Non disponible',
      telephone: p.utilisateurTelephone || null,
      nomAgence: p.utilisateurNomAgence || null,
      adresse: p.utilisateurAdresse || null,
      role: this.ownerRole || 'Propriétaire'
    };

    this.dialog.open(OwnerDialogComponent, {
      data: ownerData,
      width: '400px'
    });
  }

  ngOnInit(): void {
    this.routeSub = this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.propertyId = Number(id);
        this.loadProperty();
      }
    });
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.destroyMap();
  }

  // ===== Map =====
  private initMap(container: HTMLElement): void {
    const lat = this.property?.latitude;
    const lng = this.property?.longitude;
    if (lat == null || lng == null) return;

    this.map = L.map(container, { scrollWheelZoom: false }).setView([lat, lng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(this.map);

    const label = [this.property.adresse, this.property.quartier, this.property.ville]
      .filter(Boolean)
      .join(', ');
    const marker = L.marker([lat, lng], { icon: MAP_MARKER_ICON }).addTo(this.map);
    if (label) {
      const popup = document.createElement('span');
      popup.textContent = label; // textContent : pas d'injection HTML depuis les données
      marker.bindPopup(popup);
    }

    // Le conteneur vient d'être inséré : on laisse le layout se stabiliser avant de recalculer la taille
    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  private destroyMap(): void {
    this.map?.remove();
    this.map = null;
  }

  // ===== Photo Gallery =====
  selectPhoto(index: number): void {
    this.selectedPhotoIndex = index;
    this.cdr.detectChanges();
  }

  prevPhoto(): void {
    if (this.sortedPhotos.length > 1) {
      this.selectedPhotoIndex = (this.selectedPhotoIndex - 1 + this.sortedPhotos.length) % this.sortedPhotos.length;
      this.cdr.detectChanges();
    }
  }

  nextPhoto(): void {
    if (this.sortedPhotos.length > 1) {
      this.selectedPhotoIndex = (this.selectedPhotoIndex + 1) % this.sortedPhotos.length;
      this.cdr.detectChanges();
    }
  }

  // ===== Favorite =====
  toggleFavorite(): void {
    if (!this.isLoggedIn) {
      this.snackBar.open('Connectez-vous pour ajouter aux favoris', 'Fermer', { duration: 3000 });
      return;
    }
    this.favoriteLoading = true;
    if (this.isFavorited) {
      this.favoriteService.removeFavorite(this.propertyId).subscribe({
        next: () => {
          this.isFavorited = false;
          this.favoriteLoading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Retiré des favoris', 'Fermer', { duration: 2000 });
        },
        error: () => {
          this.favoriteLoading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Erreur lors du retrait des favoris', 'Fermer', { duration: 3000 });
        },
      });
    } else {
      this.favoriteService.addFavorite(this.propertyId).subscribe({
        next: () => {
          this.isFavorited = true;
          this.favoriteLoading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Ajouté aux favoris', 'Fermer', { duration: 2000 });
        },
        error: () => {
          this.favoriteLoading = false;
          this.cdr.detectChanges();
          this.snackBar.open('Erreur lors de l\'ajout aux favoris', 'Fermer', { duration: 3000 });
        },
      });
    }
  }

  // ===== Visit =====
  toggleVisitForm(): void {
    if (!this.isLoggedIn) {
      this.snackBar.open('Connectez-vous pour demander une visite', 'Fermer', { duration: 3000 });
      return;
    }
    this.showVisitForm = !this.showVisitForm;
    this.showReportForm = false;
    this.cdr.detectChanges();
  }

  submitVisit(): void {
    if (this.visitForm.invalid) {
      this.visitForm.markAllAsTouched();
      return;
    }
    const formValue = this.visitForm.value;
    const request: DemandeVisiteRequest = {
      annonceId: this.propertyId,
      dateVisite: formValue.dateVisite!,
      heureVisite: formValue.heureVisite!,
      message: formValue.message || undefined,
    };
    this.visitService.requestVisit(request).subscribe({
      next: () => {
        this.showVisitForm = false;
        this.visitForm.reset();
        this.cdr.detectChanges();
        this.snackBar.open('Demande de visite envoyée avec succès', 'Fermer', { duration: 3000 });
        this.loadVisitRequests();
      },
      error: () => {
        this.cdr.detectChanges();
        this.snackBar.open('Erreur lors de l\'envoi de la demande de visite', 'Fermer', { duration: 3000 });
      },
    });
  }

  // ===== Report =====
  toggleReportForm(): void {
    if (!this.isLoggedIn) {
      this.snackBar.open('Connectez-vous pour signaler cette annonce', 'Fermer', { duration: 3000 });
      return;
    }
    this.showReportForm = !this.showReportForm;
    this.showVisitForm = false;
    this.cdr.detectChanges();
  }

  submitReport(): void {
    if (this.reportForm.invalid) {
      this.reportForm.markAllAsTouched();
      return;
    }
    const formValue = this.reportForm.value;
    this.reportService.createReport({
      annonceId: this.propertyId,
      motif: formValue.motif as MotifSignalement,
      description: formValue.description || '',
    }).subscribe({
      next: () => {
        this.showReportForm = false;
        this.reportForm.reset();
        this.cdr.detectChanges();
        this.snackBar.open('Signalement envoyé avec succès', 'Fermer', { duration: 3000 });
      },
      error: () => {
        this.cdr.detectChanges();
        this.snackBar.open('Erreur lors de l\'envoi du signalement', 'Fermer', { duration: 3000 });
      },
    });
  }

  private loadProperty(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.propertyService.getPropertyById(this.propertyId).subscribe({
      next: (property) => {
        this.property = property;
        this.loading = false;
        this.cdr.detectChanges();

        if (this.isLoggedIn) {
          this.checkFavoriteStatus();
          if (this.isClient) {
            this.loadVisitRequests();
          }
        }
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  private checkFavoriteStatus(): void {
    this.favoriteService.isFavorite(this.propertyId).subscribe({
      next: (isFav) => {
        this.isFavorited = isFav;
        this.cdr.detectChanges();
      },
      error: () => {
        this.isFavorited = false;
        this.cdr.detectChanges();
      },
    });
  }

  private loadVisitRequests(): void {
    this.visitService.getMyRequests().subscribe({
      next: (visits) => {
        this.visitRequests = (visits || []).filter(v => v.annonceId === this.propertyId);
        this.cdr.detectChanges();
      },
      error: () => {
        this.visitRequests = [];
        this.cdr.detectChanges();
      },
    });
  }
}
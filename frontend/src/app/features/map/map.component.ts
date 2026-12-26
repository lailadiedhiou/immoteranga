import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, HostListener, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { SearchFiltersComponent, SearchFilters } from '../../shared/components/search-filters/search-filters.component';
import { PropertyService } from '../../core/services/property.service';
import { Annonce, TypeBien, TypeOperation } from '../../shared/models/property.model';
import L from 'leaflet';

const DAKAR_LAT = 14.7167;
const DAKAR_LNG = -17.4677;
const DEFAULT_ZOOM = 11;
const MIN_ZOOM = 4;
const WORLD_BOUNDS: L.LatLngBoundsExpression = [
  [-85, -180],
  [85, 180],
];

// Fix Leaflet default icon path issues with Angular
const DEFAULT_ICON = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

L.Marker.prototype.options.icon = DEFAULT_ICON;

const TYPE_BIEN_LABELS: Record<string, string> = {
  [TypeBien.APPARTEMENT]: 'Appartement',
  [TypeBien.MAISON]: 'Maison',
  [TypeBien.VILLA]: 'Villa',
  [TypeBien.TERRAIN]: 'Terrain',
  [TypeBien.COMMERCIAL]: 'Commercial',
  LOCAL_COMMERCIAL: 'Local commercial',
  [TypeBien.BUREAU]: 'Bureau',
  [TypeBien.STUDIO]: 'Studio',
  [TypeBien.AUTRE]: 'Autre',
};

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-map',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    NavbarComponent,
    FooterComponent,
    SearchFiltersComponent,
  ],
  templateUrl: './map.component.html',
  styleUrl: './map.component.scss',
})
export class MapComponent implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild('mapContainer', { static: true }) mapContainer!: ElementRef<HTMLDivElement>;

  private readonly propertyService = inject(PropertyService);
  private readonly router = inject(Router);

  map: L.Map | null = null;
  markers: L.Marker[] = [];
  properties: Annonce[] = [];
  loading = false;
  showFilters = true;
  totalResults = 0;
  totalMatching = 0;

  currentFilters: SearchFilters | null = null;

  get resultCountText(): string {
    if (this.loading) return 'Chargement...';
    if (this.totalResults === 0) {
      return this.totalMatching > 0
        ? `Aucun bien géolocalisé (${this.totalMatching} sans coordonnées)`
        : 'Aucun bien affiché';
    }
    const base = `${this.totalResults} bien${this.totalResults > 1 ? 's' : ''} sur la carte`;
    if (this.totalMatching > this.totalResults) {
      return `${base} (${this.totalMatching} au total)`;
    }
    return base;
  }

  ngOnInit(): void {
    this.loadProperties();
  }

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  @HostListener('window:resize')
  onWindowResize(): void {
    this.map?.invalidateSize();
  }

  onSearch(filters: SearchFilters): void {
    this.currentFilters = filters;
    this.loadProperties();
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  private initMap(): void {
    if (this.map) return;

    this.map = L.map(this.mapContainer.nativeElement, {
      center: [DAKAR_LAT, DAKAR_LNG],
      zoom: DEFAULT_ZOOM,
      minZoom: MIN_ZOOM,
      maxBounds: WORLD_BOUNDS,
      maxBoundsViscosity: 1.0,
      worldCopyJump: true,
      zoomControl: false,
      attributionControl: true,
    });

    // Place zoom controls on the right so the open filter panel never covers them
    L.control.zoom({ position: 'topright' }).addTo(this.map);

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      minZoom: MIN_ZOOM,
      maxZoom: 19,
      noWrap: true,
    }).addTo(this.map);

    // Wait for layout to settle then add markers
    setTimeout(() => {
      this.map?.invalidateSize();
      this.updateMarkers();
    }, 200);
  }

  private loadProperties(): void {
    this.loading = true;

    const apiParams: Record<string, string | number | boolean> = {};

    if (this.currentFilters) {
      const f = this.currentFilters;
      if (f.typeBien) apiParams['typeBien'] = f.typeBien;
      if (f.typeOperation) apiParams['typeOperation'] = f.typeOperation;
      if (f.ville) apiParams['ville'] = f.ville;
      if (f.prixMin !== null) apiParams['prixMin'] = f.prixMin;
      if (f.prixMax !== null) apiParams['prixMax'] = f.prixMax;
      if (f.superficieMin !== null) apiParams['superficieMin'] = f.superficieMin;
      if (f.superficieMax !== null) apiParams['superficieMax'] = f.superficieMax;
      if (f.nombrePieces !== null) apiParams['piecesMin'] = f.nombrePieces;

      switch (f.tri) {
        case 'prixAsc':
          apiParams['tri'] = 'prix-asc';
          break;
        case 'prixDesc':
          apiParams['tri'] = 'prix-desc';
          break;
        case 'superficieDesc':
          apiParams['tri'] = 'superficie-desc';
          break;
        case 'dateDesc':
        default:
          apiParams['tri'] = 'recent';
          break;
      }
    }

    const hasActiveFilters = Boolean(
      this.currentFilters &&
      (this.currentFilters.typeBien || this.currentFilters.typeOperation || this.currentFilters.ville ||
       this.currentFilters.prixMin !== null || this.currentFilters.prixMax !== null ||
       this.currentFilters.superficieMin !== null || this.currentFilters.superficieMax !== null ||
       this.currentFilters.nombrePieces !== null)
    );

    const obs$ = hasActiveFilters
      ? this.propertyService.searchProperties(apiParams)
      : this.propertyService.getValidatedProperties(apiParams);

    obs$.subscribe({
      next: (page) => {
        const content = page?.content ?? [];
        this.properties = content.filter(p => this.hasValidCoordinates(p));
        this.totalResults = this.properties.length;
        this.totalMatching = page?.totalElements ?? content.length;
        this.loading = false;
        this.updateMarkers();
      },
      error: () => {
        this.properties = [];
        this.totalResults = 0;
        this.totalMatching = 0;
        this.loading = false;
        this.updateMarkers();
      },
    });
  }

  private hasValidCoordinates(property: Annonce): boolean {
    if (property.latitude == null || property.longitude == null) return false;
    const lat = Number(property.latitude);
    const lng = Number(property.longitude);
    return Number.isFinite(lat) && Number.isFinite(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  }

  private updateMarkers(): void {
    if (!this.map) return;

    this.map.invalidateSize();

    // Clear existing markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    // Create bounds to fit all markers
    const bounds: L.LatLngBounds = L.latLngBounds([]);

    this.properties.forEach(property => {
      if (!this.hasValidCoordinates(property)) return;

      const latLng: L.LatLngExpression = [Number(property.latitude), Number(property.longitude)];
      bounds.extend(latLng);

      const popupEl = this.buildPopupElement(property);
      const marker = L.marker(latLng, { icon: DEFAULT_ICON }).bindPopup(popupEl, {
        maxWidth: 300,
        minWidth: 260,
        className: 'custom-popup',
      });

      marker.addTo(this.map!);
      this.markers.push(marker);
    });

    // Fit bounds if there are markers and map container has valid dimensions
    if (this.markers.length > 0 && bounds.isValid()) {
      const mapSize = this.map.getSize();
      if (mapSize.x > 100 && mapSize.y > 100) {
        const isDesktop = typeof window !== 'undefined' && window.innerWidth > 768;
        const leftPadding = this.showFilters && isDesktop && mapSize.x > 560 ? 450 : 40;
        this.map.fitBounds(bounds, {
          paddingTopLeft: [leftPadding, 40],
          paddingBottomRight: [40, 40],
          maxZoom: 14,
        });
      } else {
        this.map.setView(bounds.getCenter(), DEFAULT_ZOOM);
      }
    } else {
      // Reset to Dakar / Senegal view
      this.map.setView([DAKAR_LAT, DAKAR_LNG], DEFAULT_ZOOM);
    }
  }

  private buildPopupElement(property: Annonce): HTMLElement {
    const root = document.createElement('div');
    root.className = 'map-popup';

    const photoWrap = document.createElement('div');
    photoWrap.className = 'map-popup__photo';
    const thumbnailUrl = this.getPropertyThumbnail(property);
    if (thumbnailUrl && /^https?:\/\//i.test(thumbnailUrl)) {
      const img = document.createElement('img');
      img.src = thumbnailUrl;
      img.alt = property.titre ?? '';
      photoWrap.appendChild(img);
    } else {
      const placeholder = document.createElement('div');
      placeholder.className = 'map-popup__photo-placeholder';
      const span = document.createElement('span');
      span.textContent = '📷';
      placeholder.appendChild(span);
      photoWrap.appendChild(placeholder);
    }
    root.appendChild(photoWrap);

    const info = document.createElement('div');
    info.className = 'map-popup__info';

    const title = document.createElement('h4');
    title.className = 'map-popup__title';
    title.textContent = property.titre ?? '';
    info.appendChild(title);

    const price = document.createElement('div');
    price.className = 'map-popup__price';
    price.textContent = this.formatPrice(property.prix);
    info.appendChild(price);

    const meta = document.createElement('div');
    meta.className = 'map-popup__meta';
    const typeBadge = document.createElement('span');
    typeBadge.className = 'map-popup__badge';
    typeBadge.textContent = this.getTypeBienLabel(property.typeBien);
    const opBadge = document.createElement('span');
    opBadge.className = 'map-popup__badge map-popup__badge--op';
    opBadge.textContent = property.typeOperation === TypeOperation.VENTE ? 'Vente' : 'Location';
    meta.appendChild(typeBadge);
    meta.appendChild(opBadge);
    info.appendChild(meta);

    const location = document.createElement('div');
    location.className = 'map-popup__location';
    location.textContent = [property.quartier, property.ville].filter(Boolean).join(', ');
    info.appendChild(location);

    const link = document.createElement('a');
    link.href = `/property/${property.id}`;
    link.className = 'map-popup__link';
    link.textContent = 'Voir le détail →';
    link.addEventListener('click', (event) => {
      event.preventDefault();
      this.router.navigate(['/property', property.id]);
    });
    info.appendChild(link);

    root.appendChild(info);
    return root;
  }

  private getPropertyThumbnail(property: Annonce): string {
    if (property.photos && property.photos.length > 0) {
      const sorted = [...property.photos].sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
      return sorted[0].url;
    }
    return '';
  }

  private formatPrice(price: number): string {
    if (price == null) return '—';
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  }

  private getTypeBienLabel(type: TypeBien | string): string {
    return TYPE_BIEN_LABELS[type] ?? String(type);
  }
}

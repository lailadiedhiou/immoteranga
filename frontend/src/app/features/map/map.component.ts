import { Component, OnInit, OnDestroy, AfterViewInit, ViewChild, ElementRef, inject, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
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
const DEFAULT_ZOOM = 6;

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

  map: L.Map | null = null;
  markers: L.Marker[] = [];
  properties: Annonce[] = [];
  loading = false;
  showFilters = true;
  totalResults = 0;

  currentFilters: SearchFilters | null = null;

  get resultCountText(): string {
    if (this.loading) return 'Chargement...';
    if (this.totalResults === 0) return 'Aucun bien affiché';
    return `${this.totalResults} bien${this.totalResults > 1 ? 's' : ''} sur la carte`;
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
      zoomControl: true,
      attributionControl: true,
    });

    // Add OpenStreetMap tile layer
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);

    // Wait for map to be ready then add markers
    setTimeout(() => {
      this.map?.invalidateSize();
      this.updateMarkers();
    }, 200);
  }

  private loadProperties(): void {
    this.loading = true;

    let apiParams: Record<string, string | number | boolean> = {
      size: 500, // Load more for map display
    };

    if (this.currentFilters) {
      const f = this.currentFilters;
      if (f.typeBien) apiParams['typeBien'] = f.typeBien;
      if (f.typeOperation) apiParams['typeOperation'] = f.typeOperation;
      if (f.ville) apiParams['ville'] = f.ville;
      if (f.prixMin !== null) apiParams['prixMin'] = f.prixMin;
      if (f.prixMax !== null) apiParams['prixMax'] = f.prixMax;
      if (f.superficieMin !== null) apiParams['superficieMin'] = f.superficieMin;
      if (f.superficieMax !== null) apiParams['superficieMax'] = f.superficieMax;
      if (f.nombrePieces !== null) apiParams['nombrePieces'] = f.nombrePieces;

      switch (f.tri) {
        case 'prixAsc':
          apiParams['sort'] = 'prix,asc';
          break;
        case 'prixDesc':
          apiParams['sort'] = 'prix,desc';
          break;
        case 'superficieDesc':
          apiParams['sort'] = 'surface,desc';
          break;
        case 'dateDesc':
        default:
          apiParams['sort'] = 'dateCreation,desc';
          break;
      }
    }

    const obs$ = this.currentFilters &&
      (this.currentFilters.typeBien || this.currentFilters.typeOperation || this.currentFilters.ville ||
       this.currentFilters.prixMin !== null || this.currentFilters.prixMax !== null ||
       this.currentFilters.superficieMin !== null || this.currentFilters.superficieMax !== null ||
       this.currentFilters.nombrePieces !== null)
      ? this.propertyService.searchProperties(apiParams)
      : this.propertyService.getValidatedProperties(apiParams);

    obs$.subscribe({
      next: (page) => {
        this.properties = page.content.filter(p => p.latitude && p.longitude);
        this.totalResults = page.totalElements;
        this.loading = false;
        this.updateMarkers();
      },
      error: () => {
        this.properties = [];
        this.totalResults = 0;
        this.loading = false;
        this.updateMarkers();
      },
    });
  }

  private updateMarkers(): void {
    if (!this.map) return;

    // Clear existing markers
    this.markers.forEach(m => m.remove());
    this.markers = [];

    // Create bounds to fit all markers
    const bounds: L.LatLngBounds = L.latLngBounds([]);

    this.properties.forEach(property => {
      if (!property.latitude || !property.longitude) return;

      const latLng: L.LatLngExpression = [property.latitude, property.longitude];
      bounds.extend(latLng);

      const thumbnailUrl = this.getPropertyThumbnail(property);
      const formattedPrice = this.formatPrice(property.prix);
      const typeBienLabel = this.getTypeBienLabel(property.typeBien);
      const operationLabel = property.typeOperation === TypeOperation.VENTE ? 'Vente' : 'Location';

      const popupContent = `
        <div class="map-popup">
          <div class="map-popup__photo">
            ${thumbnailUrl
              ? `<img src="${thumbnailUrl}" alt="${property.titre}" />`
              : `<div class="map-popup__photo-placeholder"><span>📷</span></div>`
            }
          </div>
          <div class="map-popup__info">
            <h4 class="map-popup__title">${property.titre}</h4>
            <div class="map-popup__price">${formattedPrice}</div>
            <div class="map-popup__meta">
              <span class="map-popup__badge">${typeBienLabel}</span>
              <span class="map-popup__badge map-popup__badge--op">${operationLabel}</span>
            </div>
            <div class="map-popup__location">${property.ville}</div>
            <a href="/property/${property.id}" class="map-popup__link">Voir le détail →</a>
          </div>
        </div>
      `;

      const marker = L.marker(latLng).bindPopup(popupContent, {
        maxWidth: 300,
        minWidth: 260,
        className: 'custom-popup',
      });

      marker.addTo(this.map!);
      this.markers.push(marker);
    });

    // Fit bounds if there are markers
    if (this.markers.length > 0) {
      this.map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
    } else if (this.map) {
      // Reset to Senegal view
      this.map.setView([DAKAR_LAT, DAKAR_LNG], DEFAULT_ZOOM);
    }

    // Invalidate size after DOM update
    setTimeout(() => {
      this.map?.invalidateSize();
    }, 100);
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

  private getTypeBienLabel(type: TypeBien): string {
    const found = TYPE_BIEN_LABELS.find(t => t.value === type);
    return found ? found.label : type;
  }
}

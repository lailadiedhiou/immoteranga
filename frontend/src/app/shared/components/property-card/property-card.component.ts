import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Annonce, TypeBien, TypeOperation, Disponibilite, Photo } from '../../models/property.model';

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
  selector: 'app-property-card',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
  ],
  templateUrl: './property-card.component.html',
  styleUrl: './property-card.component.scss',
})
export class PropertyCardComponent {
  @Input({ required: true }) property!: Annonce;
  @Input() showActions: boolean = true;
  @Input() isFavorited: boolean = false;

  @Output() toggleFavorite = new EventEmitter<number>();

  TypeOperation = TypeOperation;
  Disponibilite = Disponibilite;

  get mainPhoto(): string {
    if (this.property.photos && this.property.photos.length > 0) {
      const sorted = [...this.property.photos].sort((a, b) => (a.ordre ?? 999) - (b.ordre ?? 999));
      return sorted[0].url;
    }
    return '';
  }

  get typeBienLabel(): string {
    const found = TYPE_BIEN_LABELS.find(t => t.value === this.property.typeBien);
    return found ? found.label : this.property.typeBien;
  }

  get operationLabel(): string {
    return this.property.typeOperation === TypeOperation.VENTE ? 'Vente' : 'Location';
  }

  get operationBadgeClass(): string {
    return this.property.typeOperation === TypeOperation.VENTE
      ? 'badge badge-primary'
      : 'badge badge-secondary';
  }

  get disponibiliteBadgeClass(): string {
    switch (this.property.disponibilite) {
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
    switch (this.property.disponibilite) {
      case Disponibilite.DISPONIBLE:
        return 'Disponible';
      case Disponibilite.LOUE:
        return 'Loué';
      case Disponibilite.VENDU:
        return 'Vendu';
      default:
        return this.property.disponibilite;
    }
  }

  get formattedPrice(): string {
    return this.formatPrice(this.property.prix);
  }

  get locationText(): string {
    const parts = [this.property.ville];
    return parts.filter(Boolean).join(', ');
  }

  onToggleFavorite(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.toggleFavorite.emit(this.property.id);
  }

  private formatPrice(price: number): string {
    if (price == null) return '—';
    return new Intl.NumberFormat('fr-FR').format(price) + ' FCFA';
  }
}

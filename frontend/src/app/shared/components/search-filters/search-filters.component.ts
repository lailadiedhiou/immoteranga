import { Component, EventEmitter, Output, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { TypeBien, TypeOperation } from '../../models/property.model';

export interface SearchFilters {
  typeBien: string;
  typeOperation: string;
  ville: string;
  prixMin: number | null;
  prixMax: number | null;
  superficieMin: number | null;
  superficieMax: number | null;
  nombrePieces: number | null;
  tri: string;
}

@Component({
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-search-filters',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './search-filters.component.html',
  styleUrl: './search-filters.component.scss',
})
export class SearchFiltersComponent {
  @Output() search = new EventEmitter<SearchFilters>();

  readonly typeBienOptions = [
    { value: '', label: 'Tous' },
    { value: TypeBien.APPARTEMENT, label: 'Appartement' },
    { value: TypeBien.MAISON, label: 'Maison' },
    { value: TypeBien.VILLA, label: 'Villa' },
    { value: TypeBien.TERRAIN, label: 'Terrain' },
    { value: TypeBien.COMMERCIAL, label: 'Commercial' },
    { value: TypeBien.BUREAU, label: 'Bureau' },
    { value: TypeBien.STUDIO, label: 'Studio' },
    { value: TypeBien.AUTRE, label: 'Autre' },
  ];

  readonly typeOperationOptions = [
    { value: '', label: 'Tous' },
    { value: TypeOperation.VENTE, label: 'Vente' },
    { value: TypeOperation.LOCATION, label: 'Location' },
  ];

  readonly triOptions = [
    { value: 'dateDesc', label: 'Plus récent' },
    { value: 'prixAsc', label: 'Prix croissant' },
    { value: 'prixDesc', label: 'Prix décroissant' },
    { value: 'superficieDesc', label: 'Superficie' },
  ];

  filterForm = new FormGroup({
    typeBien: new FormControl(''),
    typeOperation: new FormControl(''),
    ville: new FormControl(''),
    prixMin: new FormControl<number | null>(null),
    prixMax: new FormControl<number | null>(null),
    superficieMin: new FormControl<number | null>(null),
    superficieMax: new FormControl<number | null>(null),
    nombrePieces: new FormControl<number | null>(null),
    tri: new FormControl('dateDesc'),
  });

  onSearch(): void {
    const raw = this.filterForm.value;
    const filters: SearchFilters = {
      typeBien: raw.typeBien || '',
      typeOperation: raw.typeOperation || '',
      ville: raw.ville || '',
      prixMin: raw.prixMin != null ? Number(raw.prixMin) : null,
      prixMax: raw.prixMax != null ? Number(raw.prixMax) : null,
      superficieMin: raw.superficieMin != null ? Number(raw.superficieMin) : null,
      superficieMax: raw.superficieMax != null ? Number(raw.superficieMax) : null,
      nombrePieces: raw.nombrePieces != null ? Number(raw.nombrePieces) : null,
      tri: raw.tri || 'dateDesc',
    };
    this.search.emit(filters);
  }

  onReset(): void {
    this.filterForm.reset({
      typeBien: '',
      typeOperation: '',
      ville: '',
      prixMin: null,
      prixMax: null,
      superficieMin: null,
      superficieMax: null,
      nombrePieces: null,
      tri: 'dateDesc',
    });
    this.search.emit({
      typeBien: '',
      typeOperation: '',
      ville: '',
      prixMin: null,
      prixMax: null,
      superficieMin: null,
      superficieMax: null,
      nombrePieces: null,
      tri: 'dateDesc',
    });
  }
}

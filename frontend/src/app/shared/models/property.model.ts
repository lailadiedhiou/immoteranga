export enum TypeBien {
  APPARTEMENT = 'APPARTEMENT',
  MAISON = 'MAISON',
  VILLA = 'VILLA',
  TERRAIN = 'TERRAIN',
  COMMERCIAL = 'COMMERCIAL',
  BUREAU = 'BUREAU',
  STUDIO = 'STUDIO',
  AUTRE = 'AUTRE'
}

export enum TypeOperation {
  VENTE = 'VENTE',
  LOCATION = 'LOCATION'
}

export enum StatutValidation {
  EN_ATTENTE = 'EN_ATTENTE',
  VALIDEE = 'VALIDEE',
  REJETEE = 'REJETEE'
}

export enum Disponibilite {
  DISPONIBLE = 'DISPONIBLE',
  LOUE = 'LOUE',
  VENDU = 'VENDU'
}

export interface Photo {
  id?: number;
  url: string;
  description?: string;
  ordre?: number;
}

export interface Annonce {
  id: number;
  titre: string;
  description: string;
  typeBien: TypeBien;
  typeOperation: TypeOperation;
  prix: number;
  surface: number;
  nombreChambres?: number;
  nombreSallesDeBain?: number;
  adresse: string;
  ville: string;
  quartier?: string;
  pays?: string;
  codePostal?: string;
  latitude?: number;
  longitude?: number;
  photos: Photo[];
  statutValidation: StatutValidation;
  disponibilite: Disponibilite;
  dateCreation: string;
  dateModification?: string;
  proprietaireId?: number;
  proprietaireNom?: string;
  utilisateurId?: number;
  utilisateurNom?: string;
  utilisateurPrenom?: string;
  utilisateurNomFamille?: string;
  utilisateurEmail?: string;
  utilisateurTelephone?: string;
  utilisateurNomAgence?: string;
  utilisateurAdresse?: string;
  utilisateurRole?: string;
  categorieId?: number;
  categorieNom?: string;
  caracteristiques?: Record<string, string>;
}

export interface AnnonceRequest {
  titre: string;
  description: string;
  typeBien: TypeBien;
  typeOperation: TypeOperation;
  prix: number;
  surface: number;
  nombreChambres?: number;
  nombreSallesDeBain?: number;
  adresse: string;
  ville: string;
  quartier?: string;
  pays?: string;
  codePostal?: string;
  latitude?: number;
  longitude?: number;
  photos?: Photo[];
  categorieId?: number;
  caracteristiques?: Record<string, string>;
}
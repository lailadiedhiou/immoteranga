export enum StatutVisite {
  EN_ATTENTE = 'EN_ATTENTE',
  ACCEPTEE = 'ACCEPTEE',
  REFUSEE = 'REFUSEE',
  ANNULEE = 'ANNULEE',
  TERMINEE = 'TERMINEE'
}

export interface DemandeVisite {
  id: number;
  annonceId: number;
  annonceTitre?: string;
  clientId?: number;
  clientNom?: string;
  demandeurId?: number;
  dateVisite?: string;
  heureVisite?: string;
  message?: string;
  statut: StatutVisite;
  dateCreation: string;
  dateReponse?: string;
  annonce?: import('./property.model').Annonce;
  demandeur?: {
    id: number;
    prenom: string;
    nom: string;
    telephone?: string;
    email: string;
  };
}

export interface DemandeVisiteRequest {
  annonceId: number;
  dateVisite: string;
  heureVisite: string;
  message?: string;
}
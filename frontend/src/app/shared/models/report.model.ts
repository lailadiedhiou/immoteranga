export enum MotifSignalement {
  ANNONCE_SUSPECTE = 'ANNONCE_SUSPECTE',
  INFORMATIONS_INCORRECTES = 'INFORMATIONS_INCORRECTES',
  BIEN_INDISPONIBLE = 'BIEN_INDISPONIBLE',
  CONTENU_INAPPROPRIE = 'CONTENU_INAPPROPRIE',
  FRAUDE = 'FRAUDE',
  DOUBLON = 'DOUBLON',
  INFO_FAUSSE = 'INFO_FAUSSE',
  PHOTOS_MENSONGERES = 'PHOTOS_MENSONGERES',
  PRIX_IRREALISTE = 'PRIX_IRREALISTE',
  AUTRE = 'AUTRE'
}

export enum StatutSignalement {
  EN_ATTENTE = 'EN_ATTENTE',
  TRAITE = 'TRAITE',
  IGNORE = 'IGNORE'
}

export interface Signalement {
  id: number;
  annonceId: number;
  signalantId: number;
  motif: MotifSignalement;
  description: string;
  statut: StatutSignalement;
  dateCreation: string;
  dateTraitement?: string;
  commentaireTraitement?: string;
  annonce?: import('./property.model').Annonce;
}

export interface SignalementRequest {
  annonceId: number;
  motif: MotifSignalement;
  description: string;
}
export interface Favori {
  id: number;
  annonceId: number;
  utilisateurId: number;
 dateAjout: string;
  annonce?: import('./property.model').Annonce;
}
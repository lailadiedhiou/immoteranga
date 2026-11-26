export interface DashboardAdmin {
  totalAnnonces: number;
  totalUtilisateurs: number;
  annoncesEnAttente: number;
  totalSignalements: number;
  totalClients?: number;
  totalProprietaires?: number;
  totalAgences?: number;
  annoncesParMois?: { mois: string; count: number }[];
  utilisateursParRole?: { role: string; count: number }[];
  annoncesParVille?: { ville: string; count: number }[];
  annoncesRecentes?: Array<{
    id: number;
    titre: string;
    ville: string;
    prix: number;
    statutValidation: string;
    dateCreation: string;
  }>;
}

export interface DashboardProprietaire {
  totalAnnonces: number;
  annoncesActives: number;
  totalVisites: number;
  visitesEnAttente: number;
  vuesTotales?: number;
  annoncesParStatut?: { statut: string; count: number }[];
  visitesRecentes?: Array<{
    id: number;
    dateVisite: string;
    heureVisite: string;
    statut: string;
    annonceTitre?: string;
  }>;
}
/** Chiffres publics affichés dans le hero de la page d'accueil. */
export interface StatistiquesPubliques {
  totalAnnonces: number;
  totalProprietaires: number;
  totalVilles: number;
}

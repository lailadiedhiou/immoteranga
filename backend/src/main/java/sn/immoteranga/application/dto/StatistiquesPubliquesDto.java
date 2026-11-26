package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * Chiffres affichés publiquement (hero de la page d'accueil).
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StatistiquesPubliquesDto {

    /** Annonces validées (visibles sur le site). */
    private long totalAnnonces;
    /** Propriétaires et agences inscrits. */
    private long totalProprietaires;
    /** Villes distinctes couvertes par les annonces validées. */
    private long totalVilles;
}

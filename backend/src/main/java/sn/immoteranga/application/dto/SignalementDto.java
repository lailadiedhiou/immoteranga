package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.MotifSignalement;
import sn.immoteranga.domain.enums.StatutSignalement;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SignalementDto {

    private Long id;
    private Long utilisateurId;
    private Long signalantId;
    private String utilisateurNom;
    private Long annonceId;
    private String annonceTitre;
    private MotifSignalement motif;
    private String description;
    private StatutSignalement statut;
    private LocalDateTime dateCreation;
}
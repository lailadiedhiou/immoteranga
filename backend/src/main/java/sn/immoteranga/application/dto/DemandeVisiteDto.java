package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.StatutVisite;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeVisiteDto {

    private Long id;
    private Long clientId;
    private String clientNom;
    private Long annonceId;
    private String annonceTitre;
    private String message;
    private String dateVisite;
    private String heureVisite;
    private StatutVisite statut;
    private LocalDateTime dateCreation;
}
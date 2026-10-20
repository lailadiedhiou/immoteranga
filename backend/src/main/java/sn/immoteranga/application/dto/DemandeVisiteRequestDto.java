package sn.immoteranga.application.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeVisiteRequestDto {

    @NotNull(message = "L'identifiant de l'annonce est obligatoire")
    private Long annonceId;

    private String message;

    private String dateVisite;

    private String heureVisite;
}
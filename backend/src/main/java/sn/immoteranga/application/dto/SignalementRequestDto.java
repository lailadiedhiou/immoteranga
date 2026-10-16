package sn.immoteranga.application.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.MotifSignalement;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SignalementRequestDto {

    @NotNull(message = "L'identifiant de l'annonce est obligatoire")
    private Long annonceId;

    @NotNull(message = "Le motif du signalement est obligatoire")
    private MotifSignalement motif;

    private String description;
}
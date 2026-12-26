package sn.immoteranga.application.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.AssertTrue;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.TypeBien;
import sn.immoteranga.domain.enums.TypeOperation;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnnonceRequestDto {

    @NotBlank(message = "Le titre est obligatoire")
    @Size(min = 5, max = 200, message = "Le titre doit contenir entre 5 et 200 caractères")
    private String titre;

    private String description;

    @NotNull(message = "Le type de bien est obligatoire")
    private TypeBien typeBien;

    @NotNull(message = "Le type d'opération est obligatoire")
    private TypeOperation typeOperation;

    @NotNull(message = "Le prix est obligatoire")
    @Positive(message = "Le prix doit être positif")
    private Double prix;

    @Positive(message = "La superficie doit être positive")
    private Double superficie;

    private Integer nombrePieces;

    private Integer nombreChambres;

    @NotBlank(message = "La ville est obligatoire")
    @Size(min = 2, max = 100, message = "La ville doit contenir entre 2 et 100 caractères")
    private String ville;

    private String quartier;

    private String adresse;

    @DecimalMin(value = "-90.0", message = "La latitude doit être comprise entre -90 et 90")
    @DecimalMax(value = "90.0", message = "La latitude doit être comprise entre -90 et 90")
    private Double latitude;

    @DecimalMin(value = "-180.0", message = "La longitude doit être comprise entre -180 et 180")
    @DecimalMax(value = "180.0", message = "La longitude doit être comprise entre -180 et 180")
    private Double longitude;

    @AssertTrue(message = "La latitude et la longitude doivent être fournies ensemble")
    public boolean isCoordonneesCoherentes() {
        return (latitude == null) == (longitude == null);
    }
}

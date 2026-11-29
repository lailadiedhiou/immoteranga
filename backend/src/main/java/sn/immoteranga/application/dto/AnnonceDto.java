package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.Disponibilite;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.enums.TypeBien;
import sn.immoteranga.domain.enums.TypeOperation;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AnnonceDto {

    private Long id;
    private String titre;
    private String description;
    private TypeBien typeBien;
    private TypeOperation typeOperation;
    private Double prix;
    private Double superficie;
    private Integer nombrePieces;
    private Integer nombreChambres;
    private String ville;
    private String quartier;
    private String adresse;
    private Double latitude;
    private Double longitude;
    private Disponibilite disponibilite;
    private StatutValidation statutValidation;
    private Long utilisateurId;
    private String utilisateurNom;
    private String utilisateurPrenom;
    private String utilisateurNomFamille;
    private String utilisateurEmail;
    private String utilisateurTelephone;
    private String utilisateurNomAgence;
    private String utilisateurAdresse;
    private String utilisateurRole;
    private List<PhotoDto> photos;
    private LocalDateTime dateCreation;
}

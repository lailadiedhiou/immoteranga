package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import sn.immoteranga.domain.enums.Role;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UtilisateurDto {

    private Long id;
    private String prenom;
    private String nom;
    private String email;
    private String telephone;
    private Role role;
    private String adresse;
    private String nomAgence;
    private Boolean actif;
    private LocalDateTime dateCreation;
}

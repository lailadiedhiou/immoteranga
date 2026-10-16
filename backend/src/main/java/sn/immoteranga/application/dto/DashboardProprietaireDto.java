package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardProprietaireDto {

    private long totalAnnonces;
    private long annoncesActives;
    private long demandesVisite;
    private long visitesAcceptees;
    private long visitesRefusees;
    private long visitesEnAttente;
}
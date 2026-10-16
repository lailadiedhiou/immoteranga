package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardAdminDto {

    private long totalUtilisateurs;
    private long totalAnnonces;
    private long annoncesEnAttente;
    private long annoncesValidees;
    private long annoncesRejetees;
    private long totalSignalements;
    private long totalClients;
    private long totalProprietaires;
    private long totalAgences;
}

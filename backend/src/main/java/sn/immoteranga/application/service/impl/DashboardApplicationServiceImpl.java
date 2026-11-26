package sn.immoteranga.application.service.impl;

import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.DashboardAdminDto;
import sn.immoteranga.application.dto.DashboardProprietaireDto;
import sn.immoteranga.application.dto.StatistiquesPubliquesDto;
import sn.immoteranga.application.service.DashboardApplicationService;
import sn.immoteranga.domain.enums.Role;
import sn.immoteranga.domain.enums.StatutSignalement;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.enums.StatutVisite;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.DemandeVisiteRepositoryPort;
import sn.immoteranga.domain.repository.SignalementRepositoryPort;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

@Service
public class DashboardApplicationServiceImpl implements DashboardApplicationService {

    private final UtilisateurRepositoryPort utilisateurRepository;
    private final AnnonceRepositoryPort annonceRepository;
    private final SignalementRepositoryPort signalementRepository;
    private final DemandeVisiteRepositoryPort demandeVisiteRepository;

    public DashboardApplicationServiceImpl(UtilisateurRepositoryPort utilisateurRepository,
                                              AnnonceRepositoryPort annonceRepository,
                                              SignalementRepositoryPort signalementRepository,
                                              DemandeVisiteRepositoryPort demandeVisiteRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.annonceRepository = annonceRepository;
        this.signalementRepository = signalementRepository;
        this.demandeVisiteRepository = demandeVisiteRepository;
    }

    @Override
    public DashboardAdminDto getAdminDashboard() {
        return DashboardAdminDto.builder()
                .totalUtilisateurs(utilisateurRepository.count())
                .totalAnnonces(annonceRepository.count())
                .annoncesEnAttente(annonceRepository.countByStatut(StatutValidation.EN_ATTENTE))
                .annoncesValidees(annonceRepository.countByStatut(StatutValidation.VALIDEE))
                .annoncesRejetees(annonceRepository.countByStatut(StatutValidation.REJETEE))
                .totalSignalements(signalementRepository.count())
                .totalClients(utilisateurRepository.countByRole(Role.CLIENT))
                .totalProprietaires(utilisateurRepository.countByRole(Role.PROPRIETAIRE))
                .totalAgences(utilisateurRepository.countByRole(Role.AGENCE))
                .build();
    }

    @Override
    public DashboardProprietaireDto getProprietaireDashboard(Long proprietaireId) {
        return DashboardProprietaireDto.builder()
                .totalAnnonces(annonceRepository.countByUtilisateurId(proprietaireId))
                .annoncesActives(annonceRepository.countByUtilisateurIdAndStatut(proprietaireId, StatutValidation.VALIDEE))
                .demandesVisite(demandeVisiteRepository.countByAnnonceUtilisateurId(proprietaireId))
                .visitesAcceptees(demandeVisiteRepository.countByStatut(StatutVisite.ACCEPTEE))
                .visitesRefusees(demandeVisiteRepository.countByStatut(StatutVisite.REFUSEE))
                .visitesEnAttente(demandeVisiteRepository.countByStatut(StatutVisite.EN_ATTENTE))
                .build();
    }

    @Override
    public StatistiquesPubliquesDto getStatistiquesPubliques() {
        return StatistiquesPubliquesDto.builder()
                .totalAnnonces(annonceRepository.countByStatut(StatutValidation.VALIDEE))
                .totalProprietaires(utilisateurRepository.countByRole(Role.PROPRIETAIRE)
                        + utilisateurRepository.countByRole(Role.AGENCE))
                .totalVilles(annonceRepository.countDistinctVilleByStatut(StatutValidation.VALIDEE))
                .build();
    }
}

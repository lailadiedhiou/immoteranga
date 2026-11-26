package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.DashboardAdminDto;
import sn.immoteranga.application.dto.DashboardProprietaireDto;
import sn.immoteranga.application.dto.StatistiquesPubliquesDto;

public interface DashboardApplicationService {

    DashboardAdminDto getAdminDashboard();

    DashboardProprietaireDto getProprietaireDashboard(Long proprietaireId);

    StatistiquesPubliquesDto getStatistiquesPubliques();
}
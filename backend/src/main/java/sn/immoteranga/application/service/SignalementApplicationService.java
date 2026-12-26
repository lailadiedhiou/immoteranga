package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.SignalementDto;
import sn.immoteranga.application.dto.SignalementRequestDto;
import sn.immoteranga.domain.enums.StatutSignalement;

import java.util.List;

public interface SignalementApplicationService {

    SignalementDto signaler(SignalementRequestDto dto, Long utilisateurId);

    List<SignalementDto> getAll();

    List<SignalementDto> getByUtilisateurId(Long utilisateurId);

    List<SignalementDto> getByAnnonceId(Long annonceId);

    SignalementDto traiter(Long id);

    long countByStatut(StatutSignalement statut);
}
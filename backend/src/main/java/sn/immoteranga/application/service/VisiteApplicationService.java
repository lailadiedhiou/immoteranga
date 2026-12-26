package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.DemandeVisiteDto;
import sn.immoteranga.application.dto.DemandeVisiteRequestDto;

import java.util.List;

public interface VisiteApplicationService {

    DemandeVisiteDto createDemande(DemandeVisiteRequestDto dto, Long clientId);

    List<DemandeVisiteDto> getByClientId(Long clientId);

    List<DemandeVisiteDto> getByAnnonceId(Long annonceId);

    List<DemandeVisiteDto> getByAnnonceId(Long annonceId, Long utilisateurId, boolean admin);

    DemandeVisiteDto accepter(Long id, Long proprietaireId);

    DemandeVisiteDto refuser(Long id, Long proprietaireId);

    List<DemandeVisiteDto> getByProprietaireId(Long proprietaireId);
}
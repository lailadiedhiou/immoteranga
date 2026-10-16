package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.AnnonceDto;
import sn.immoteranga.application.dto.AnnonceRequestDto;
import sn.immoteranga.application.dto.AnnonceUpdateDto;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.enums.TypeBien;
import sn.immoteranga.domain.enums.TypeOperation;

import java.util.List;

public interface AnnonceApplicationService {

    AnnonceDto create(AnnonceRequestDto dto, Long utilisateurId);

    AnnonceDto update(Long id, AnnonceUpdateDto dto, Long utilisateurId);

    void delete(Long id, Long utilisateurId);

    AnnonceDto getById(Long id);

    List<AnnonceDto> getValidatedAnnonces();

    List<AnnonceDto> search(TypeBien typeBien, TypeOperation typeOperation,
                             String ville, String quartier,
                             Double prixMin, Double prixMax,
                             Double superficieMin, Double superficieMax,
                             Integer piecesMin, Integer piecesMax,
                             String tri);

    List<AnnonceDto> getByUtilisateurId(Long utilisateurId);

    AnnonceDto valider(Long id);

    AnnonceDto rejeter(Long id);

    List<AnnonceDto> getAll();

    List<AnnonceDto> getAnnoncesEnAttente();

    long countByStatut(StatutValidation statut);
}
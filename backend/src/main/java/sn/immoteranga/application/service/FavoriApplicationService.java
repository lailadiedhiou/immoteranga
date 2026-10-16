package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.FavoriDto;

import java.util.List;

public interface FavoriApplicationService {

    FavoriDto add(Long utilisateurId, Long annonceId);

    void remove(Long utilisateurId, Long annonceId);

    List<FavoriDto> getByUtilisateurId(Long utilisateurId);

    boolean isFavori(Long utilisateurId, Long annonceId);
}
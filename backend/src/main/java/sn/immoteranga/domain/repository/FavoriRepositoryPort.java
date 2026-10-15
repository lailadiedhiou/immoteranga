package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.Favori;
import sn.immoteranga.domain.model.Annonce;
import java.util.List;
import java.util.Optional;

public interface FavoriRepositoryPort {
    Favori save(Favori favori);
    void deleteById(Long id);
    Optional<Favori> findByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId);
    List<Favori> findByUtilisateurId(Long utilisateurId);
    List<Annonce> findAnnoncesByUtilisateurId(Long utilisateurId);
    boolean existsByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId);
}

package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.Favori;

import java.util.List;
import java.util.Optional;

public interface FavoriJpaRepository extends JpaRepository<Favori, Long> {

    List<Favori> findByUtilisateurId(Long utilisateurId);

    Optional<Favori> findByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId);

    boolean existsByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId);

    @Query("SELECT f.annonce FROM Favori f WHERE f.utilisateur.id = :utilisateurId")
    List<Annonce> findAnnoncesByUtilisateurId(@Param("utilisateurId") Long utilisateurId);
}

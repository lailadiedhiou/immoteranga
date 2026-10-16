package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import sn.immoteranga.domain.enums.StatutVisite;
import sn.immoteranga.domain.model.DemandeVisite;

import java.util.List;

public interface DemandeVisiteJpaRepository extends JpaRepository<DemandeVisite, Long> {

    List<DemandeVisite> findByClientId(Long clientId);

    List<DemandeVisite> findByAnnonceId(Long annonceId);

    List<DemandeVisite> findByAnnonceIdAndStatut(Long annonceId, StatutVisite statut);

    @Query("SELECT dv FROM DemandeVisite dv WHERE dv.annonce.utilisateur.id = :proprietaireId")
    List<DemandeVisite> findByAnnonceUtilisateurId(@Param("proprietaireId") Long proprietaireId);

    long countByClientId(Long clientId);

    long countByStatut(StatutVisite statut);

    @Query("SELECT COUNT(dv) FROM DemandeVisite dv WHERE dv.annonce.utilisateur.id = :proprietaireId")
    long countByAnnonceUtilisateurId(@Param("proprietaireId") Long proprietaireId);
}

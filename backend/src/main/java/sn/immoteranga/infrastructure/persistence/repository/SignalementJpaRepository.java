package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.immoteranga.domain.enums.StatutSignalement;
import sn.immoteranga.domain.model.Signalement;

import java.util.List;

public interface SignalementJpaRepository extends JpaRepository<Signalement, Long> {

    List<Signalement> findByAnnonceId(Long annonceId);

    List<Signalement> findByUtilisateurId(Long utilisateurId);

    List<Signalement> findByStatut(StatutSignalement statut);

    long countByStatut(StatutSignalement statut);
}

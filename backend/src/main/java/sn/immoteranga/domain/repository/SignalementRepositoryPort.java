package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.Signalement;
import sn.immoteranga.domain.enums.StatutSignalement;
import java.util.List;
import java.util.Optional;

public interface SignalementRepositoryPort {
    Signalement save(Signalement signalement);
    Optional<Signalement> findById(Long id);
    List<Signalement> findAll();
    List<Signalement> findByAnnonceId(Long annonceId);
    List<Signalement> findByUtilisateurId(Long utilisateurId);
    List<Signalement> findByStatut(StatutSignalement statut);
    void deleteById(Long id);
    long count();
    long countByStatut(StatutSignalement statut);
}
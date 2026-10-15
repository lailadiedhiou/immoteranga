package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.DemandeVisite;
import sn.immoteranga.domain.enums.StatutVisite;
import java.util.List;
import java.util.Optional;

public interface DemandeVisiteRepositoryPort {
    DemandeVisite save(DemandeVisite demande);
    Optional<DemandeVisite> findById(Long id);
    List<DemandeVisite> findAll();
    List<DemandeVisite> findByClientId(Long clientId);
    List<DemandeVisite> findByAnnonceId(Long annonceId);
    List<DemandeVisite> findByAnnonceIdAndStatut(Long annonceId, StatutVisite statut);
    List<DemandeVisite> findByAnnonceUtilisateurId(Long proprietaireId);
    void deleteById(Long id);
    long count();
    long countByClientId(Long clientId);
    long countByStatut(StatutVisite statut);
    long countByAnnonceUtilisateurId(Long proprietaireId);
}
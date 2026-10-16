package sn.immoteranga.infrastructure.persistence.adapter;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.enums.StatutVisite;
import sn.immoteranga.domain.model.DemandeVisite;
import sn.immoteranga.domain.repository.DemandeVisiteRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.DemandeVisiteJpaRepository;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class DemandeVisiteRepositoryAdapter implements DemandeVisiteRepositoryPort {

    private final DemandeVisiteJpaRepository jpaRepository;

    @Override
    public DemandeVisite save(DemandeVisite demande) {
        return jpaRepository.save(demande);
    }

    @Override
    public Optional<DemandeVisite> findById(Long id) {
        return jpaRepository.findById(id);
    }

    @Override
    public List<DemandeVisite> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public List<DemandeVisite> findByClientId(Long clientId) {
        return jpaRepository.findByClientId(clientId);
    }

    @Override
    public List<DemandeVisite> findByAnnonceId(Long annonceId) {
        return jpaRepository.findByAnnonceId(annonceId);
    }

    @Override
    public List<DemandeVisite> findByAnnonceIdAndStatut(Long annonceId, StatutVisite statut) {
        return jpaRepository.findByAnnonceIdAndStatut(annonceId, statut);
    }

    @Override
    public List<DemandeVisite> findByAnnonceUtilisateurId(Long proprietaireId) {
        return jpaRepository.findByAnnonceUtilisateurId(proprietaireId);
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public long count() {
        return jpaRepository.count();
    }

    @Override
    public long countByClientId(Long clientId) {
        return jpaRepository.countByClientId(clientId);
    }

    @Override
    public long countByStatut(StatutVisite statut) {
        return jpaRepository.countByStatut(statut);
    }

    @Override
    public long countByAnnonceUtilisateurId(Long proprietaireId) {
        return jpaRepository.countByAnnonceUtilisateurId(proprietaireId);
    }
}
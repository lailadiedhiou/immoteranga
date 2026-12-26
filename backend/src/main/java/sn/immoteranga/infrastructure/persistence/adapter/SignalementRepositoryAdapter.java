package sn.immoteranga.infrastructure.persistence.adapter;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.enums.StatutSignalement;
import sn.immoteranga.domain.model.Signalement;
import sn.immoteranga.domain.repository.SignalementRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.SignalementJpaRepository;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class SignalementRepositoryAdapter implements SignalementRepositoryPort {

    private final SignalementJpaRepository jpaRepository;

    @Override
    public Signalement save(Signalement signalement) {
        return jpaRepository.save(signalement);
    }

    @Override
    public Optional<Signalement> findById(Long id) {
        return jpaRepository.findById(id);
    }

    @Override
    public List<Signalement> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public List<Signalement> findByAnnonceId(Long annonceId) {
        return jpaRepository.findByAnnonceId(annonceId);
    }

    @Override
    public List<Signalement> findByUtilisateurId(Long utilisateurId) {
        return jpaRepository.findByUtilisateurId(utilisateurId);
    }

    @Override
    public List<Signalement> findByStatut(StatutSignalement statut) {
        return jpaRepository.findByStatut(statut);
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
    public long countByStatut(StatutSignalement statut) {
        return jpaRepository.countByStatut(statut);
    }
}

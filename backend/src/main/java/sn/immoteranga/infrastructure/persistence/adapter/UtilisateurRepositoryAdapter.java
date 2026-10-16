package sn.immoteranga.infrastructure.persistence.adapter;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.enums.Role;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.UtilisateurJpaRepository;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class UtilisateurRepositoryAdapter implements UtilisateurRepositoryPort {

    private final UtilisateurJpaRepository jpaRepository;

    @Override
    public Utilisateur save(Utilisateur utilisateur) {
        return jpaRepository.save(utilisateur);
    }

    @Override
    public Optional<Utilisateur> findById(Long id) {
        return jpaRepository.findById(id);
    }

    @Override
    public Optional<Utilisateur> findByEmail(String email) {
        return jpaRepository.findByEmail(email);
    }

    @Override
    public List<Utilisateur> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public List<Utilisateur> findByRole(Role role) {
        return jpaRepository.findByRole(role);
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public boolean existsByEmail(String email) {
        return jpaRepository.existsByEmail(email);
    }

    @Override
    public long count() {
        return jpaRepository.count();
    }

    @Override
    public long countByRole(Role role) {
        return jpaRepository.countByRole(role);
    }
}

package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.enums.Role;
import java.util.List;
import java.util.Optional;

public interface UtilisateurRepositoryPort {
    Utilisateur save(Utilisateur utilisateur);
    Optional<Utilisateur> findById(Long id);
    Optional<Utilisateur> findByEmail(String email);
    List<Utilisateur> findAll();
    List<Utilisateur> findByRole(Role role);
    void deleteById(Long id);
    boolean existsByEmail(String email);
    long count();
    long countByRole(Role role);
}
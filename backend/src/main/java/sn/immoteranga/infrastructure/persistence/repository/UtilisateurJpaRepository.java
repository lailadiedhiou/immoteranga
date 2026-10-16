package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.immoteranga.domain.enums.Role;
import sn.immoteranga.domain.model.Utilisateur;

import java.util.List;
import java.util.Optional;

public interface UtilisateurJpaRepository extends JpaRepository<Utilisateur, Long> {

    Optional<Utilisateur> findByEmail(String email);

    List<Utilisateur> findByRole(Role role);

    boolean existsByEmail(String email);

    long countByRole(Role role);
}

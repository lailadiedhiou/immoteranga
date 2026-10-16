package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import sn.immoteranga.domain.model.CategorieBien;

public interface CategorieBienJpaRepository extends JpaRepository<CategorieBien, Long> {
}

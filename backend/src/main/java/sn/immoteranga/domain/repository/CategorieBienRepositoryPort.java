package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.CategorieBien;
import java.util.List;
import java.util.Optional;

public interface CategorieBienRepositoryPort {
    CategorieBien save(CategorieBien categorie);
    Optional<CategorieBien> findById(Long id);
    List<CategorieBien> findAll();
    void deleteById(Long id);
}

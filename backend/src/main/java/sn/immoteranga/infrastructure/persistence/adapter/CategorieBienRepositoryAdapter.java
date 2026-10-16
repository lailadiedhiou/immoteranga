package sn.immoteranga.infrastructure.persistence.adapter;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.model.CategorieBien;
import sn.immoteranga.domain.repository.CategorieBienRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.CategorieBienJpaRepository;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class CategorieBienRepositoryAdapter implements CategorieBienRepositoryPort {

    private final CategorieBienJpaRepository jpaRepository;

    @Override
    public CategorieBien save(CategorieBien categorie) {
        return jpaRepository.save(categorie);
    }

    @Override
    public Optional<CategorieBien> findById(Long id) {
        return jpaRepository.findById(id);
    }

    @Override
    public List<CategorieBien> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }
}
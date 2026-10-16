package sn.immoteranga.infrastructure.persistence.adapter;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.Favori;
import sn.immoteranga.domain.repository.FavoriRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.FavoriJpaRepository;

import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class FavoriRepositoryAdapter implements FavoriRepositoryPort {

    private final FavoriJpaRepository jpaRepository;

    @Override
    public Favori save(Favori favori) {
        return jpaRepository.save(favori);
    }

    @Override
    public void deleteById(Long id) {
        jpaRepository.deleteById(id);
    }

    @Override
    public Optional<Favori> findByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId) {
        return jpaRepository.findByUtilisateurIdAndAnnonceId(utilisateurId, annonceId);
    }

    @Override
    public List<Favori> findByUtilisateurId(Long utilisateurId) {
        return jpaRepository.findByUtilisateurId(utilisateurId);
    }

    @Override
    public List<Annonce> findAnnoncesByUtilisateurId(Long utilisateurId) {
        return jpaRepository.findAnnoncesByUtilisateurId(utilisateurId);
    }

    @Override
    public boolean existsByUtilisateurIdAndAnnonceId(Long utilisateurId, Long annonceId) {
        return jpaRepository.existsByUtilisateurIdAndAnnonceId(utilisateurId, annonceId);
    }
}

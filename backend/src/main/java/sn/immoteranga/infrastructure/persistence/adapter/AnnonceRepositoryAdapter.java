package sn.immoteranga.infrastructure.persistence.adapter;

import jakarta.persistence.EntityManager;
import jakarta.persistence.criteria.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import sn.immoteranga.domain.enums.*;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.infrastructure.persistence.repository.AnnonceJpaRepository;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Component
@RequiredArgsConstructor
public class AnnonceRepositoryAdapter implements AnnonceRepositoryPort {

    private final AnnonceJpaRepository jpaRepository;
    private final EntityManager entityManager;

    @Override
    public Annonce save(Annonce annonce) {
        return jpaRepository.save(annonce);
    }

    @Override
    public Optional<Annonce> findById(Long id) {
        return jpaRepository.findById(id);
    }

    @Override
    public List<Annonce> findAll() {
        return jpaRepository.findAll();
    }

    @Override
    public List<Annonce> findByUtilisateurId(Long utilisateurId) {
        return jpaRepository.findByUtilisateurId(utilisateurId);
    }

    @Override
    public List<Annonce> findValidated() {
        return jpaRepository.findByDisponibiliteAndStatutValidation(
                Disponibilite.DISPONIBLE, StatutValidation.VALIDEE);
    }

    @Override
    public List<Annonce> findByStatut(StatutValidation statut) {
        return jpaRepository.findByStatutValidation(statut);
    }

    @Override
    public List<Annonce> search(TypeBien typeBien, TypeOperation typeOperation,
                                 String ville, String quartier,
                                 Double prixMin, Double prixMax,
                                 Double superficieMin, Double superficieMax,
                                 Integer piecesMin, Integer piecesMax,
                                 String tri) {
        CriteriaBuilder cb = entityManager.getCriteriaBuilder();
        CriteriaQuery<Annonce> query = cb.createQuery(Annonce.class);
        Root<Annonce> root = query.from(Annonce.class);

        List<Predicate> predicates = new ArrayList<>();

        // Only validated and available annonces
        predicates.add(cb.equal(root.get("statutValidation"), StatutValidation.VALIDEE));
        predicates.add(cb.equal(root.get("disponibilite"), Disponibilite.DISPONIBLE));

        if (typeBien != null) {
            predicates.add(cb.equal(root.get("typeBien"), typeBien));
        }
        if (typeOperation != null) {
            predicates.add(cb.equal(root.get("typeOperation"), typeOperation));
        }
        if (ville != null && !ville.isBlank()) {
            predicates.add(cb.like(cb.lower(root.get("ville")), "%" + ville.toLowerCase() + "%"));
        }
        if (quartier != null && !quartier.isBlank()) {
            predicates.add(cb.like(cb.lower(root.get("quartier")), "%" + quartier.toLowerCase() + "%"));
        }
        if (prixMin != null) {
            predicates.add(cb.ge(root.get("prix"), prixMin));
        }
        if (prixMax != null) {
            predicates.add(cb.le(root.get("prix"), prixMax));
        }
        if (superficieMin != null) {
            predicates.add(cb.ge(root.get("superficie"), superficieMin));
        }
        if (superficieMax != null) {
            predicates.add(cb.le(root.get("superficie"), superficieMax));
        }
        if (piecesMin != null) {
            predicates.add(cb.ge(root.get("nombrePieces"), piecesMin));
        }
        if (piecesMax != null) {
            predicates.add(cb.le(root.get("nombrePieces"), piecesMax));
        }

        query.where(predicates.toArray(new Predicate[0]));

        // Sorting
        if (tri != null && !tri.isBlank()) {
            switch (tri.toLowerCase()) {
                case "prix-asc":
                    query.orderBy(cb.asc(root.get("prix")));
                    break;
                case "prix-desc":
                    query.orderBy(cb.desc(root.get("prix")));
                    break;
                case "superficie-asc":
                    query.orderBy(cb.asc(root.get("superficie")));
                    break;
                case "superficie-desc":
                    query.orderBy(cb.desc(root.get("superficie")));
                    break;
                case "recent":
                default:
                    query.orderBy(cb.desc(root.get("dateCreation")));
                    break;
            }
        } else {
            query.orderBy(cb.desc(root.get("dateCreation")));
        }

        return entityManager.createQuery(query).getResultList();
    }

    @Override
    public List<Annonce> findByVille(String ville) {
        return jpaRepository.findByVille(ville);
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
    public long countByStatut(StatutValidation statut) {
        return jpaRepository.findByStatutValidation(statut).size();
    }

    @Override
    public long countByUtilisateurId(Long utilisateurId) {
        return jpaRepository.countByUtilisateurId(utilisateurId);
    }

    @Override
    public long countByUtilisateurIdAndStatut(Long utilisateurId, StatutValidation statut) {
        return jpaRepository.countByUtilisateurIdAndStatut(utilisateurId, statut);
    }

    @Override
    public long countByCategorieId(Long categorieId) {
        return jpaRepository.countByCategorieId(categorieId);
    }

    @Override
    public long countByCategorieIdAndStatut(Long categorieId, StatutValidation statut) {
        return jpaRepository.countByCategorieIdAndStatut(categorieId, statut);
    }

    @Override
    public long countDistinctVilleByStatut(StatutValidation statut) {
        return jpaRepository.countDistinctVilleByStatut(statut);
    }
}

package sn.immoteranga.domain.repository;

import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.enums.*;
import java.util.List;
import java.util.Optional;

public interface AnnonceRepositoryPort {
    Annonce save(Annonce annonce);
    Optional<Annonce> findById(Long id);
    List<Annonce> findAll();
    List<Annonce> findByUtilisateurId(Long utilisateurId);
    List<Annonce> findValidated();
    List<Annonce> findByStatut(StatutValidation statut);
    List<Annonce> search(TypeBien typeBien, TypeOperation typeOperation,
                          String ville, String quartier,
                          Double prixMin, Double prixMax,
                          Double superficieMin, Double superficieMax,
                          Integer piecesMin, Integer piecesMax,
                          String tri);
    List<Annonce> findByVille(String ville);
    void deleteById(Long id);
    long count();
    long countByStatut(StatutValidation statut);
    long countByUtilisateurId(Long utilisateurId);
    long countByUtilisateurIdAndStatut(Long utilisateurId, StatutValidation statut);
    long countByCategorieId(Long categorieId);
    long countByCategorieIdAndStatut(Long categorieId, StatutValidation statut);
    long countDistinctVilleByStatut(StatutValidation statut);
}
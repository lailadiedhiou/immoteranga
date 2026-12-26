package sn.immoteranga.infrastructure.persistence.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import sn.immoteranga.domain.enums.Disponibilite;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.model.Annonce;

import java.util.List;

public interface AnnonceJpaRepository extends JpaRepository<Annonce, Long>, JpaSpecificationExecutor<Annonce> {

    List<Annonce> findByUtilisateurId(Long utilisateurId);

    List<Annonce> findByStatutValidation(StatutValidation statutValidation);

    List<Annonce> findByDisponibiliteAndStatutValidation(Disponibilite disponibilite, StatutValidation statutValidation);

    List<Annonce> findByVille(String ville);

    @Query("SELECT COUNT(a) FROM Annonce a WHERE a.utilisateur.id = :utilisateurId")
    long countByUtilisateurId(@Param("utilisateurId") Long utilisateurId);

    @Query("SELECT COUNT(a) FROM Annonce a WHERE a.utilisateur.id = :utilisateurId AND a.statutValidation = :statut")
    long countByUtilisateurIdAndStatut(@Param("utilisateurId") Long utilisateurId, @Param("statut") StatutValidation statut);

    @Query("SELECT COUNT(a) FROM Annonce a WHERE a.categorie.id = :categorieId")
    long countByCategorieId(@Param("categorieId") Long categorieId);

    @Query("SELECT COUNT(a) FROM Annonce a WHERE a.categorie.id = :categorieId AND a.statutValidation = :statut")
    long countByCategorieIdAndStatut(@Param("categorieId") Long categorieId,
                                     @Param("statut") StatutValidation statut);

    @Query("SELECT COUNT(DISTINCT LOWER(TRIM(a.ville))) FROM Annonce a WHERE a.statutValidation = :statut AND a.ville IS NOT NULL AND TRIM(a.ville) <> ''")
    long countDistinctVilleByStatut(@Param("statut") StatutValidation statut);
}

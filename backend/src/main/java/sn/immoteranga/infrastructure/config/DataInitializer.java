package sn.immoteranga.infrastructure.config;

import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import sn.immoteranga.domain.enums.*;
import sn.immoteranga.domain.model.*;
import sn.immoteranga.domain.repository.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Données de démonstration réservées au profil dev.
 * Aucun mot de passe en clair n'est stocké dans cette classe.
 */
@Component
@Profile("dev")
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    /*
     * Hash BCrypt (coût 10) destiné uniquement aux comptes de démonstration.
     * Mot de passe de démonstration correspondant : password
     * Ne jamais réutiliser ce hash ou ce mot de passe en production.
     */
    private static final String HASHED_PASSWORD =
            "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGgUvD9p2n9pJ6U3Ue";

    private final UtilisateurRepositoryPort utilisateurRepo;
    private final CategorieBienRepositoryPort categorieRepo;
    private final AnnonceRepositoryPort annonceRepo;
    private final FavoriRepositoryPort favoriRepo;
    private final DemandeVisiteRepositoryPort demandeVisiteRepo;
    private final SignalementRepositoryPort signalementRepo;

    @Override
    @Transactional
    public void run(String... args) {
        // Ne pas ajouter de données de démonstration à une base déjà utilisée.
        if (utilisateurRepo.count() > 0) {
            return;
        }

        List<Utilisateur> utilisateurs = creerUtilisateurs();
        Utilisateur amadou = utilisateurs.get(0);
        Utilisateur fatou = utilisateurs.get(1);
        Utilisateur ibrahima = utilisateurs.get(2);
        Utilisateur aissatou = utilisateurs.get(3);
        Utilisateur omar = utilisateurs.get(4);
        Utilisateur mamadou = utilisateurs.get(5);

        List<CategorieBien> categories = creerCategories();

        List<Annonce> annonces = creerAnnonces(
                amadou, fatou, ibrahima, aissatou, omar, mamadou);
        ajouterPhotos(annonces);

        // 5 favoris : uniquement des associations utilisateur-annonce.
        creerFavori(amadou, annonces.get(0));
        creerFavori(amadou, annonces.get(2));
        creerFavori(fatou, annonces.get(1));
        creerFavori(fatou, annonces.get(4));
        creerFavori(amadou, annonces.get(6));

        // 5 demandes de visite avec plusieurs statuts.
        creerDemande(amadou, annonces.get(0), StatutVisite.EN_ATTENTE,
                "Je souhaite visiter ce bien.");
        creerDemande(fatou, annonces.get(1), StatutVisite.ACCEPTEE,
                "Disponible pour une visite en fin de journée.");
        creerDemande(amadou, annonces.get(2), StatutVisite.REFUSEE,
                "Demande de visite.");
        creerDemande(fatou, annonces.get(4), StatutVisite.TERMINEE,
                "Visite effectuée.");
        creerDemande(amadou, annonces.get(6), StatutVisite.EN_ATTENTE,
                "Merci de me préciser les disponibilités.");

        // 2 signalements : un en attente et un déjà traité.
        signalementRepo.save(Signalement.builder()
                .utilisateur(amadou)
                .annonce(annonces.get(10))
                .motif(MotifSignalement.ANNONCE_SUSPECTE)
                .description("Les informations de cette annonce semblent suspectes.")
                .statut(StatutSignalement.EN_ATTENTE)
                .build());

        signalementRepo.save(Signalement.builder()
                .utilisateur(fatou)
                .annonce(annonces.get(11))
                .motif(MotifSignalement.INFORMATIONS_INCORRECTES)
                .description("Certaines informations semblent incorrectes.")
                .statut(StatutSignalement.TRAITE)
                .build());
    }

    private List<Utilisateur> creerUtilisateurs() {
        List<Utilisateur> resultat = new ArrayList<>();

        resultat.add(sauverUtilisateur("Amadou", "Diallo",
                "amadou.diallo@email.com", Role.CLIENT, "Medina, Dakar", null,
                "+221770000001"));
        resultat.add(sauverUtilisateur("Fatou", "Ndiaye",
                "fatou.ndiaye@email.com", Role.CLIENT, "Plateau, Dakar", null,
                "+221770000002"));
        resultat.add(sauverUtilisateur("Ibrahima", "Fall",
                "ibrahima.fall@email.com", Role.PROPRIETAIRE, "Almadies, Dakar", null,
                "+221770000003"));
        resultat.add(sauverUtilisateur("Aissatou", "Sy",
                "aissatou.sy@email.com", Role.PROPRIETAIRE, "Sacré-Cœur, Dakar", null,
                "+221770000004"));
        resultat.add(sauverUtilisateur("Omar", "Ba",
                "omar.ba@agenceimmo.sn", Role.AGENCE, "Point E, Dakar", "Agence Immo Ba",
                "+221770000005"));
        resultat.add(sauverUtilisateur("Mamadou", "Diop",
                "mamadou.diop@senegalimmo.sn", Role.AGENCE, "Liberté, Dakar", "Senegal Immo",
                "+221770000006"));
        resultat.add(sauverUtilisateur("Admin", "ImmoTeranga",
                "admin@immoteranga.sn", Role.ADMIN, "Dakar", null,
                "+221770000007"));

        return resultat;
    }

    private Utilisateur sauverUtilisateur(String prenom, String nom, String email,
                                          Role role, String adresse, String nomAgence,
                                          String telephone) {
        return utilisateurRepo.save(Utilisateur.builder()
                .prenom(prenom)
                .nom(nom)
                .email(email)
                .motDePasse(HASHED_PASSWORD)
                .role(role)
                .adresse(adresse)
                .nomAgence(nomAgence)
                .telephone(telephone)
                .actif(true)
                .build());
    }

    private List<CategorieBien> creerCategories() {
        List<CategorieBien> categories = new ArrayList<>();
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Appartement").description("Appartements à louer ou à vendre.").build()));
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Maison").description("Maisons individuelles.").build()));
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Villa").description("Villas et résidences.").build()));
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Terrain").description("Terrains à vendre.").build()));
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Bureau").description("Bureaux professionnels.").build()));
        categories.add(categorieRepo.save(CategorieBien.builder()
                .nom("Local Commercial").description("Locaux destinés aux activités commerciales.").build()));
        return categories;
    }

    private List<Annonce> creerAnnonces(Utilisateur client1, Utilisateur client2,
                                        Utilisateur proprietaire1, Utilisateur proprietaire2,
                                        Utilisateur agence1, Utilisateur agence2) {
        List<Annonce> annonces = new ArrayList<>();

        annonces.add(creerAnnonce("Appartement lumineux aux Almadies",
                "Appartement moderne proche des commodités.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 450000, 95, 4, "Almadies", proprietaire1, StatutValidation.VALIDEE,
                14.7486, -17.5150));
        annonces.add(creerAnnonce("Appartement au Plateau",
                "Appartement bien situé au cœur de Dakar.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 350000, 80, 3, "Plateau", proprietaire2, StatutValidation.VALIDEE,
                14.6730, -17.4380));
        annonces.add(creerAnnonce("Villa familiale à Ngor",
                "Villa avec cour dans un quartier résidentiel.", TypeBien.VILLA,
                TypeOperation.VENTE, 95000000, 260, 6, "Ngor", proprietaire1, StatutValidation.VALIDEE,
                14.7470, -17.5130));
        annonces.add(creerAnnonce("Maison à Sacré-Cœur",
                "Maison adaptée à une famille.", TypeBien.MAISON,
                TypeOperation.VENTE, 68000000, 180, 5, "Sacré-Cœur", proprietaire2, StatutValidation.VALIDEE,
                14.7036, -17.4630));
        annonces.add(creerAnnonce("Terrain à vendre à Diamniadio",
                "Terrain destiné à un projet immobilier.", TypeBien.TERRAIN,
                TypeOperation.VENTE, 18000000, 300, null, "Diamniadio", agence1, StatutValidation.VALIDEE,
                14.7160, -17.1830));
        annonces.add(creerAnnonce("Bureau professionnel à Point E",
                "Espace professionnel accessible.", TypeBien.BUREAU,
                TypeOperation.LOCATION, 600000, 110, 4, "Point E", agence2, StatutValidation.VALIDEE,
                14.7010, -17.4630));
        annonces.add(creerAnnonce("Appartement meublé à Mermoz",
                "Appartement meublé pour séjour ou location longue durée.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 550000, 100, 4, "Mermoz", agence1, StatutValidation.VALIDEE,
                14.7340, -17.4730));
        annonces.add(creerAnnonce("Local commercial à Liberté 6",
                "Local bien placé pour une activité commerciale.", TypeBien.LOCAL_COMMERCIAL,
                TypeOperation.LOCATION, 300000, 65, null, "Liberté 6", agence2, StatutValidation.VALIDEE,
                14.7520, -17.4560));
        annonces.add(creerAnnonce("Maison à vendre à Rufisque",
                "Maison située dans un secteur résidentiel.", TypeBien.MAISON,
                TypeOperation.VENTE, 42000000, 150, 4, "Rufisque", proprietaire1, StatutValidation.VALIDEE,
                14.7300, -17.2700));
        annonces.add(creerAnnonce("Terrain à vendre à Tivaouane Peulh",
                "Terrain à proximité des axes routiers.", TypeBien.TERRAIN,
                TypeOperation.VENTE, 12000000, 225, null, "Tivaouane Peulh", proprietaire2, StatutValidation.VALIDEE,
                14.7650, -17.3540));
        annonces.add(creerAnnonce("Villa contemporaine à Yoff",
                "Annonce en attente de validation administrative.", TypeBien.VILLA,
                TypeOperation.VENTE, 115000000, 310, 7, "Yoff", agence1, StatutValidation.EN_ATTENTE,
                14.7460, -17.4810));
        annonces.add(creerAnnonce("Appartement à louer à Ouakam",
                "Annonce de démonstration en attente de validation.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 275000, 70, 3, "Ouakam", agence2, StatutValidation.EN_ATTENTE,
                14.7180, -17.4900));

        return annonces;
    }

    private Annonce creerAnnonce(String titre, String description, TypeBien typeBien,
                                 TypeOperation operation, double prix, double superficie,
                                 Integer pieces, String quartier, Utilisateur auteur,
                                 StatutValidation statut, double latitude, double longitude) {
        return annonceRepo.save(Annonce.builder()
                .titre(titre)
                .description(description)
                .typeBien(typeBien)
                .typeOperation(operation)
                .prix(prix)
                .superficie(superficie)
                .nombrePieces(pieces)
                .ville("Dakar")
                .quartier(quartier)
                .adresse(quartier + ", Dakar, Sénégal")
                .latitude(latitude)
                .longitude(longitude)
                .disponibilite(Disponibilite.DISPONIBLE)
                .statutValidation(statut)
                .utilisateur(auteur)
                .photos(new ArrayList<>())
                .build());
    }

    private void ajouterPhotos(List<Annonce> annonces) {
        String[] images = {
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
                "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea",
                "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
                "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde",
                "https://images.unsplash.com/photo-1500382017468-9049fed747ef",
                "https://images.unsplash.com/photo-1497366754035-f200968a6e72",
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
                "https://images.unsplash.com/photo-1497366811353-6870744d04b2",
                "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3",
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
                "https://images.unsplash.com/photo-1600585154526-990dced4db0d",
                "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c",
                "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3",
                "https://images.unsplash.com/photo-1600047509782-20d39509f26d",
                "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d",
                "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea"
        };

        for (int i = 0; i < annonces.size(); i++) {
            int nombrePhotos = i < 4 ? 2 : 1; // 4 annonces x 2 photos + 8 x 1 = 16
            for (int j = 0; j < nombrePhotos; j++) {
                Photo photo = Photo.builder()
                        .url(images[(i * 2 + j) % images.length] + "?auto=format&fit=crop&w=1200&q=80")
                        .photoPrincipale(j == 0)
                        .annonce(annonces.get(i))
                        .build();
                annonces.get(i).getPhotos().add(photo);
            }
            // La relation Annonce.photos est en cascade ALL : sauvegarder l'annonce persiste ses photos.
            annonceRepo.save(annonces.get(i));
        }
    }

    private void creerFavori(Utilisateur utilisateur, Annonce annonce) {
        favoriRepo.save(Favori.builder()
                .utilisateur(utilisateur)
                .annonce(annonce)
                .build());
    }

    private void creerDemande(Utilisateur client, Annonce annonce,
                              StatutVisite statut, String message) {
        demandeVisiteRepo.save(DemandeVisite.builder()
                .client(client)
                .annonce(annonce)
                .statut(statut)
                .message(message)
                .dateVisite("2026-11-15")
                .heureVisite("15:00")
                .build());
    }
}

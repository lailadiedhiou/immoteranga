package sn.immoteranga.infrastructure.config;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import sn.immoteranga.domain.enums.*;
import sn.immoteranga.domain.model.*;
import sn.immoteranga.domain.repository.*;

import java.util.ArrayList;
import java.util.List;

/**
 * Initialisation des donnees de demonstration pour le profil prod.
 * N'insere de donnees que si la base est completement vide.
 */
@Slf4j
@Component
@Profile("prod")
@RequiredArgsConstructor
public class ProdDataInitializer implements CommandLineRunner {

    private final UtilisateurRepositoryPort utilisateurRepo;
    private final CategorieBienRepositoryPort categorieRepo;
    private final AnnonceRepositoryPort annonceRepo;
    private final FavoriRepositoryPort favoriRepo;
    private final DemandeVisiteRepositoryPort demandeVisiteRepo;
    private final SignalementRepositoryPort signalementRepo;

    @Override
    @Transactional
    public void run(String... args) {
        if (utilisateurRepo.count() > 0) {
            log.info("[ProdDataInitializer] Donnees deja presentes, aucune action.");
            return;
        }

        log.info("[ProdDataInitializer] Initialisation des donnees de demonstration...");

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        List<Utilisateur> utilisateurs = creerUtilisateurs(encoder);
        Utilisateur amadou = utilisateurs.get(0);
        Utilisateur fatou = utilisateurs.get(1);
        Utilisateur ibrahima = utilisateurs.get(2);
        Utilisateur aissatou = utilisateurs.get(3);
        Utilisateur agenceOmar = utilisateurs.get(4);
        Utilisateur agenceMamadou = utilisateurs.get(5);

        List<CategorieBien> categories = creerCategories();
        CategorieBien catAppart = categories.get(0);
        CategorieBien catMaison = categories.get(1);
        CategorieBien catVilla = categories.get(2);
        CategorieBien catTerrain = categories.get(3);
        CategorieBien catBureau = categories.get(4);
        CategorieBien catLocal = categories.get(5);

        List<Annonce> annonces = creerAnnonces(
                amadou, fatou, ibrahima, aissatou, agenceOmar, agenceMamadou,
                catAppart, catMaison, catVilla, catTerrain, catBureau, catLocal);
        ajouterPhotos(annonces);

        creerFavori(amadou, annonces.get(0));
        creerFavori(amadou, annonces.get(2));
        creerFavori(fatou, annonces.get(1));
        creerFavori(fatou, annonces.get(4));
        creerFavori(amadou, annonces.get(6));

        creerDemande(amadou, annonces.get(0), StatutVisite.EN_ATTENTE, "Je souhaite visiter ce bien.");
        creerDemande(fatou, annonces.get(1), StatutVisite.ACCEPTEE, "Disponible en fin de journee.");
        creerDemande(amadou, annonces.get(2), StatutVisite.REFUSEE, "Demande de visite.");
        creerDemande(fatou, annonces.get(4), StatutVisite.TERMINEE, "Visite effectuee.");
        creerDemande(amadou, annonces.get(6), StatutVisite.EN_ATTENTE, "Merci de preciser les disponibilites.");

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

        log.info("[ProdDataInitializer] Initialisation terminee : {} utilisateurs, {} annonces.",
                utilisateurs.size() + 1, annonces.size());
    }

    private List<Utilisateur> creerUtilisateurs(BCryptPasswordEncoder encoder) {
        List<Utilisateur> list = new ArrayList<>();

        String adminPassword = System.getenv("ADMIN_PASSWORD");
        if (adminPassword == null || adminPassword.isBlank()) {
            throw new IllegalStateException("ADMIN_PASSWORD doit etre defini (variable d'environnement) pour creer le compte administrateur.");
        }
        utilisateurRepo.save(Utilisateur.builder()
                .prenom("Admin").nom("ImmoTeranga")
                .email("admin@immoteranga.sn")
                .motDePasse(encoder.encode(adminPassword))
                .role(Role.ADMIN).adresse("Dakar, Senegal")
                .telephone("+221770000007").actif(true).build());
        log.info("[ProdDataInitializer] Compte admin cree : admin@immoteranga.sn");

        String userPassword = System.getenv("DEMO_PASSWORD");
        if (userPassword == null || userPassword.isBlank()) {
            throw new IllegalStateException("DEMO_PASSWORD doit etre defini (variable d'environnement) pour creer les comptes de demonstration.");
        }
        String hashedUserPassword = encoder.encode(userPassword);

        list.add(sauverUtilisateur("Amadou", "Diallo",
                "amadou.diallo@email.com", Role.CLIENT, "Medina, Dakar", null, "+221770000001", hashedUserPassword));
        list.add(sauverUtilisateur("Fatou", "Ndiaye",
                "fatou.ndiaye@email.com", Role.CLIENT, "Plateau, Dakar", null, "+221770000002", hashedUserPassword));
        list.add(sauverUtilisateur("Ibrahima", "Fall",
                "ibrahima.fall@email.com", Role.PROPRIETAIRE, "Almadies, Dakar", null, "+221770000003",
                hashedUserPassword));
        list.add(sauverUtilisateur("Aissatou", "Sy",
                "aissatou.sy@email.com", Role.PROPRIETAIRE, "Sacre-Coeur, Dakar", null, "+221770000004",
                hashedUserPassword));
        list.add(sauverUtilisateur("Omar", "Ba",
                "omar.ba@agenceimmo.sn", Role.AGENCE, "Point E, Dakar", "Agence Immo Ba", "+221770000005",
                hashedUserPassword));
        list.add(sauverUtilisateur("Mamadou", "Diop",
                "mamadou.diop@senegalimmo.sn", Role.AGENCE, "Liberte, Dakar", "Senegal Immo", "+221770000006",
                hashedUserPassword));

        return list;
    }

    private Utilisateur sauverUtilisateur(String prenom, String nom, String email,
            Role role, String adresse, String nomAgence,
            String telephone, String hashedPassword) {
        return utilisateurRepo.save(Utilisateur.builder()
                .prenom(prenom).nom(nom).email(email)
                .motDePasse(hashedPassword)
                .role(role).adresse(adresse).nomAgence(nomAgence)
                .telephone(telephone).actif(true).build());
    }

    private List<CategorieBien> creerCategories() {
        List<CategorieBien> list = new ArrayList<>();
        list.add(categorieRepo.save(
                CategorieBien.builder().nom("Appartement").description("Appartements a louer ou a vendre.").build()));
        list.add(categorieRepo
                .save(CategorieBien.builder().nom("Maison").description("Maisons individuelles.").build()));
        list.add(categorieRepo
                .save(CategorieBien.builder().nom("Villa").description("Villas et residences de standing.").build()));
        list.add(categorieRepo
                .save(CategorieBien.builder().nom("Terrain").description("Terrains a vendre ou a louer.").build()));
        list.add(categorieRepo
                .save(CategorieBien.builder().nom("Bureau").description("Bureaux et espaces professionnels.").build()));
        list.add(categorieRepo.save(CategorieBien.builder().nom("Local Commercial")
                .description("Locaux destines aux activites commerciales.").build()));
        return list;
    }

    private List<Annonce> creerAnnonces(
            Utilisateur client1, Utilisateur client2,
            Utilisateur proprio1, Utilisateur proprio2,
            Utilisateur agence1, Utilisateur agence2,
            CategorieBien catAppart, CategorieBien catMaison, CategorieBien catVilla,
            CategorieBien catTerrain, CategorieBien catBureau, CategorieBien catLocal) {

        List<Annonce> list = new ArrayList<>();

        list.add(creerAnnonce("Appartement lumineux aux Almadies",
                "Appartement moderne proche des commodites.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 450000, 95, 4, "Almadies", proprio1, StatutValidation.VALIDEE, catAppart,
                14.7486, -17.5150));
        list.add(creerAnnonce("Appartement au Plateau",
                "Appartement bien situe au coeur de Dakar.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 350000, 80, 3, "Plateau", proprio2, StatutValidation.VALIDEE, catAppart,
                14.6730, -17.4380));
        list.add(creerAnnonce("Villa familiale a Ngor",
                "Villa avec cour dans un quartier residentiel.", TypeBien.VILLA,
                TypeOperation.VENTE, 95000000, 260, 6, "Ngor", proprio1, StatutValidation.VALIDEE, catVilla,
                14.7470, -17.5130));
        list.add(creerAnnonce("Maison a Sacre-Coeur",
                "Maison adaptee a une famille.", TypeBien.MAISON,
                TypeOperation.VENTE, 68000000, 180, 5, "Sacre-Coeur", proprio2, StatutValidation.VALIDEE, catMaison,
                14.7036, -17.4630));
        list.add(creerAnnonce("Terrain a vendre a Diamniadio",
                "Terrain destine a un projet immobilier.", TypeBien.TERRAIN,
                TypeOperation.VENTE, 18000000, 300, null, "Diamniadio", agence1, StatutValidation.VALIDEE, catTerrain,
                14.7160, -17.1830));
        list.add(creerAnnonce("Bureau professionnel a Point E",
                "Espace professionnel accessible.", TypeBien.BUREAU,
                TypeOperation.LOCATION, 600000, 110, 4, "Point E", agence2, StatutValidation.VALIDEE, catBureau,
                14.7010, -17.4630));
        list.add(creerAnnonce("Appartement meuble a Mermoz",
                "Appartement meuble pour sejour ou location longue duree.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 550000, 100, 4, "Mermoz", agence1, StatutValidation.VALIDEE, catAppart,
                14.7340, -17.4730));
        list.add(creerAnnonce("Local commercial a Liberte 6",
                "Local bien place pour une activite commerciale.", TypeBien.LOCAL_COMMERCIAL,
                TypeOperation.LOCATION, 300000, 65, null, "Liberte 6", agence2, StatutValidation.VALIDEE, catLocal,
                14.7520, -17.4560));
        list.add(creerAnnonce("Maison a vendre a Rufisque",
                "Maison situee dans un secteur residentiel.", TypeBien.MAISON,
                TypeOperation.VENTE, 42000000, 150, 4, "Rufisque", proprio1, StatutValidation.VALIDEE, catMaison,
                14.7300, -17.2700));
        list.add(creerAnnonce("Terrain a vendre a Tivaouane Peulh",
                "Terrain a proximite des axes routiers.", TypeBien.TERRAIN,
                TypeOperation.VENTE, 12000000, 225, null, "Tivaouane Peulh", proprio2, StatutValidation.VALIDEE,
                catTerrain,
                14.7650, -17.3540));
        list.add(creerAnnonce("Villa contemporaine a Yoff",
                "Annonce en attente de validation.", TypeBien.VILLA,
                TypeOperation.VENTE, 115000000, 310, 7, "Yoff", agence1, StatutValidation.EN_ATTENTE, catVilla,
                14.7460, -17.4810));
        list.add(creerAnnonce("Appartement a louer a Ouakam",
                "Annonce de demonstration en attente de validation.", TypeBien.APPARTEMENT,
                TypeOperation.LOCATION, 275000, 70, 3, "Ouakam", agence2, StatutValidation.EN_ATTENTE, catAppart,
                14.7180, -17.4900));

        return list;
    }

    private Annonce creerAnnonce(String titre, String description, TypeBien typeBien,
            TypeOperation operation, double prix, double superficie,
            Integer pieces, String quartier, Utilisateur auteur,
            StatutValidation statut, CategorieBien categorie,
            double latitude, double longitude) {
        return annonceRepo.save(Annonce.builder()
                .titre(titre).description(description)
                .typeBien(typeBien).typeOperation(operation)
                .prix(prix).superficie(superficie).nombrePieces(pieces)
                .ville("Dakar").quartier(quartier)
                .adresse(quartier + ", Dakar, Senegal")
                .latitude(latitude)
                .longitude(longitude)
                .disponibilite(Disponibilite.DISPONIBLE)
                .statutValidation(statut)
                .utilisateur(auteur)
                .categorie(categorie)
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
            int nbPhotos = i < 4 ? 2 : 1;
            for (int j = 0; j < nbPhotos; j++) {
                Photo photo = Photo.builder()
                        .url(images[(i * 2 + j) % images.length] + "?auto=format&fit=crop&w=1200&q=80")
                        .photoPrincipale(j == 0)
                        .annonce(annonces.get(i))
                        .build();
                annonces.get(i).getPhotos().add(photo);
            }
            annonceRepo.save(annonces.get(i));
        }
    }

    private void creerFavori(Utilisateur utilisateur, Annonce annonce) {
        favoriRepo.save(Favori.builder()
                .utilisateur(utilisateur).annonce(annonce).build());
    }

    private void creerDemande(Utilisateur client, Annonce annonce,
            StatutVisite statut, String message) {
        demandeVisiteRepo.save(DemandeVisite.builder()
                .client(client).annonce(annonce)
                .statut(statut).message(message)
                .dateVisite("2026-11-15").heureVisite("15:00")
                .build());
    }
}
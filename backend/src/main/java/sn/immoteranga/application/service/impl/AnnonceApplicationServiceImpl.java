package sn.immoteranga.application.service.impl;

import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.*;
import sn.immoteranga.application.service.AnnonceApplicationService;
import sn.immoteranga.domain.enums.*;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.Photo;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.CategorieBienRepositoryPort;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@Service
public class AnnonceApplicationServiceImpl implements AnnonceApplicationService {

    private final AnnonceRepositoryPort annonceRepository;
    private final UtilisateurRepositoryPort utilisateurRepository;
    private final CategorieBienRepositoryPort categorieRepository;

    public AnnonceApplicationServiceImpl(AnnonceRepositoryPort annonceRepository,
                                          UtilisateurRepositoryPort utilisateurRepository,
                                          CategorieBienRepositoryPort categorieRepository) {
        this.annonceRepository = annonceRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.categorieRepository = categorieRepository;
    }

    @Override
    public AnnonceDto create(AnnonceRequestDto dto, Long utilisateurId) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + utilisateurId));

        Annonce annonce = Annonce.builder()
                .titre(dto.getTitre())
                .description(dto.getDescription())
                .typeBien(dto.getTypeBien())
                .typeOperation(dto.getTypeOperation())
                .prix(dto.getPrix())
                .superficie(dto.getSuperficie())
                .nombrePieces(dto.getNombrePieces())
                .nombreChambres(dto.getNombreChambres())
                .ville(dto.getVille())
                .quartier(dto.getQuartier())
                .adresse(dto.getAdresse())
                .latitude(dto.getLatitude())
                .longitude(dto.getLongitude())
                .disponibilite(Disponibilite.DISPONIBLE)
                .statutValidation(StatutValidation.EN_ATTENTE)
                .utilisateur(utilisateur)
                .categorie(findCategoryForType(dto.getTypeBien()))
                .build();

        annonce = annonceRepository.save(annonce);
        return toDto(annonce);
    }

    private sn.immoteranga.domain.model.CategorieBien findCategoryForType(TypeBien typeBien) {
        String expectedName = switch (typeBien) {
            case APPARTEMENT -> "Appartement";
            case MAISON -> "Maison";
            case VILLA -> "Villa";
            case TERRAIN -> "Terrain";
            case BUREAU -> "Bureau";
            case LOCAL_COMMERCIAL -> "Local Commercial";
        };
        return categorieRepository.findAll().stream()
                .filter(categorie -> expectedName.equalsIgnoreCase(categorie.getNom()))
                .findFirst()
                .orElse(null);
    }

    @Override
    public AnnonceDto update(Long id, AnnonceUpdateDto dto, Long utilisateurId) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + id));

        if (!annonce.getUtilisateur().getId().equals(utilisateurId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à modifier cette annonce");
        }

        annonce.setTitre(dto.getTitre());
        annonce.setDescription(dto.getDescription());
        annonce.setTypeBien(dto.getTypeBien());
        annonce.setTypeOperation(dto.getTypeOperation());
        annonce.setPrix(dto.getPrix());
        annonce.setSuperficie(dto.getSuperficie());
        annonce.setNombrePieces(dto.getNombrePieces());
        annonce.setNombreChambres(dto.getNombreChambres());
        annonce.setVille(dto.getVille());
        annonce.setQuartier(dto.getQuartier());
        annonce.setAdresse(dto.getAdresse());
        annonce.setLatitude(dto.getLatitude());
        annonce.setLongitude(dto.getLongitude());

        annonce = annonceRepository.save(annonce);
        return toDto(annonce);
    }

    @Override
    public void delete(Long id, Long utilisateurId) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + id));

        if (!annonce.getUtilisateur().getId().equals(utilisateurId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à supprimer cette annonce");
        }

        annonceRepository.deleteById(id);
    }

    @Override
    public AnnonceDto getById(Long id) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + id));
        return toDto(annonce);
    }

    @Override
    public List<AnnonceDto> getValidatedAnnonces() {
        return annonceRepository.findValidated().stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<AnnonceDto> search(TypeBien typeBien, TypeOperation typeOperation,
                                    String ville, String quartier,
                                    Double prixMin, Double prixMax,
                                    Double superficieMin, Double superficieMax,
                                    Integer piecesMin, Integer piecesMax,
                                    String tri) {
        return annonceRepository.search(typeBien, typeOperation, ville, quartier,
                        prixMin, prixMax, superficieMin, superficieMax, piecesMin, piecesMax, tri)
                .stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<AnnonceDto> getByUtilisateurId(Long utilisateurId) {
        return annonceRepository.findByUtilisateurId(utilisateurId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public AnnonceDto valider(Long id) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + id));

        if (annonce.getStatutValidation() != StatutValidation.EN_ATTENTE) {
            throw new RuntimeException("Seules les annonces en attente peuvent être validées");
        }

        annonce.setStatutValidation(StatutValidation.VALIDEE);
        annonce = annonceRepository.save(annonce);
        return toDto(annonce);
    }

    @Override
    public AnnonceDto rejeter(Long id) {
        Annonce annonce = annonceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + id));

        if (annonce.getStatutValidation() != StatutValidation.EN_ATTENTE) {
            throw new RuntimeException("Seules les annonces en attente peuvent être rejetées");
        }

        annonce.setStatutValidation(StatutValidation.REJETEE);
        annonce = annonceRepository.save(annonce);
        return toDto(annonce);
    }

    @Override
    public List<AnnonceDto> getAll() {
        return annonceRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<AnnonceDto> getAnnoncesEnAttente() {
        return annonceRepository.findByStatut(StatutValidation.EN_ATTENTE).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public long countByStatut(StatutValidation statut) {
        return annonceRepository.countByStatut(statut);
    }

    private AnnonceDto toDto(Annonce annonce) {
        List<PhotoDto> photoDtos = annonce.getPhotos() != null
                ? annonce.getPhotos().stream().map(this::toPhotoDto).toList()
                : List.of();

        return AnnonceDto.builder()
                .id(annonce.getId())
                .titre(annonce.getTitre())
                .description(annonce.getDescription())
                .typeBien(annonce.getTypeBien())
                .typeOperation(annonce.getTypeOperation())
                .prix(annonce.getPrix())
                .superficie(annonce.getSuperficie())
                .nombrePieces(annonce.getNombrePieces())
                .nombreChambres(annonce.getNombreChambres())
                .ville(annonce.getVille())
                .quartier(annonce.getQuartier())
                .adresse(annonce.getAdresse())
                .latitude(annonce.getLatitude())
                .longitude(annonce.getLongitude())
                .disponibilite(annonce.getDisponibilite())
                .statutValidation(annonce.getStatutValidation())
                .utilisateurId(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getId() : null)
                .utilisateurNom(annonce.getUtilisateur() != null
                        ? annonce.getUtilisateur().getPrenom() + " " + annonce.getUtilisateur().getNom()
                        : null)
                .utilisateurPrenom(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getPrenom() : null)
                .utilisateurNomFamille(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getNom() : null)
                .utilisateurEmail(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getEmail() : null)
                .utilisateurTelephone(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getTelephone() : null)
                .utilisateurNomAgence(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getNomAgence() : null)
                .utilisateurAdresse(annonce.getUtilisateur() != null ? annonce.getUtilisateur().getAdresse() : null)
                .utilisateurRole(annonce.getUtilisateur() != null && annonce.getUtilisateur().getRole() != null
                        ? annonce.getUtilisateur().getRole().name() : null)
                .photos(photoDtos)
                .dateCreation(annonce.getDateCreation())
                .build();
    }

    private PhotoDto toPhotoDto(Photo photo) {
        return PhotoDto.builder()
                .id(photo.getId())
                .url(photo.getUrl())
                .photoPrincipale(photo.getPhotoPrincipale())
                .build();
    }
}
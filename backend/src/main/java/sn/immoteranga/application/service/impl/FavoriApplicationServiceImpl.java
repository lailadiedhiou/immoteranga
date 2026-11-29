package sn.immoteranga.application.service.impl;

import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.AnnonceDto;
import sn.immoteranga.application.dto.FavoriDto;
import sn.immoteranga.application.dto.PhotoDto;
import sn.immoteranga.application.service.FavoriApplicationService;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.Favori;
import sn.immoteranga.domain.model.Photo;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.FavoriRepositoryPort;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@Service
public class FavoriApplicationServiceImpl implements FavoriApplicationService {

    private final FavoriRepositoryPort favoriRepository;
    private final UtilisateurRepositoryPort utilisateurRepository;
    private final AnnonceRepositoryPort annonceRepository;

    public FavoriApplicationServiceImpl(FavoriRepositoryPort favoriRepository,
                                          UtilisateurRepositoryPort utilisateurRepository,
                                          AnnonceRepositoryPort annonceRepository) {
        this.favoriRepository = favoriRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.annonceRepository = annonceRepository;
    }

    @Override
    public FavoriDto add(Long utilisateurId, Long annonceId) {
        if (favoriRepository.existsByUtilisateurIdAndAnnonceId(utilisateurId, annonceId)) {
            throw new RuntimeException("Cette annonce est déjà dans vos favoris");
        }

        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + utilisateurId));

        Annonce annonce = annonceRepository.findById(annonceId)
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + annonceId));

        Favori favori = Favori.builder()
                .utilisateur(utilisateur)
                .annonce(annonce)
                .build();

        favori = favoriRepository.save(favori);
        return toDto(favori);
    }

    @Override
    public void remove(Long utilisateurId, Long annonceId) {
        Favori favori = favoriRepository.findByUtilisateurIdAndAnnonceId(utilisateurId, annonceId)
                .orElseThrow(() -> new RuntimeException("Ce favori n'existe pas"));
        favoriRepository.deleteById(favori.getId());
    }

    @Override
    public List<FavoriDto> getByUtilisateurId(Long utilisateurId) {
        return favoriRepository.findByUtilisateurId(utilisateurId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public boolean isFavori(Long utilisateurId, Long annonceId) {
        return favoriRepository.existsByUtilisateurIdAndAnnonceId(utilisateurId, annonceId);
    }

    private FavoriDto toDto(Favori favori) {
        return FavoriDto.builder()
                .id(favori.getId())
                .annonce(toAnnonceDto(favori.getAnnonce()))
                .dateCreation(favori.getDateCreation())
                .build();
    }

    private AnnonceDto toAnnonceDto(Annonce annonce) {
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
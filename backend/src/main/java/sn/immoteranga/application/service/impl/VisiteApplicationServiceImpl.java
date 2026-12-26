package sn.immoteranga.application.service.impl;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import sn.immoteranga.application.dto.DemandeVisiteDto;
import sn.immoteranga.application.dto.DemandeVisiteRequestDto;
import sn.immoteranga.application.service.VisiteApplicationService;
import sn.immoteranga.domain.enums.StatutVisite;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.DemandeVisite;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.DemandeVisiteRepositoryPort;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@Service
public class VisiteApplicationServiceImpl implements VisiteApplicationService {

    private final DemandeVisiteRepositoryPort demandeVisiteRepository;
    private final UtilisateurRepositoryPort utilisateurRepository;
    private final AnnonceRepositoryPort annonceRepository;

    public VisiteApplicationServiceImpl(DemandeVisiteRepositoryPort demandeVisiteRepository,
                                          UtilisateurRepositoryPort utilisateurRepository,
                                          AnnonceRepositoryPort annonceRepository) {
        this.demandeVisiteRepository = demandeVisiteRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.annonceRepository = annonceRepository;
    }

    @Override
    public DemandeVisiteDto createDemande(DemandeVisiteRequestDto dto, Long clientId) {
        Utilisateur client = utilisateurRepository.findById(clientId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + clientId));

        Annonce annonce = annonceRepository.findById(dto.getAnnonceId())
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + dto.getAnnonceId()));

        // A client cannot request a visit on their own property
        if (annonce.getUtilisateur().getId().equals(clientId)) {
            throw new RuntimeException("Vous ne pouvez pas demander une visite pour votre propre annonce");
        }

        DemandeVisite demande = DemandeVisite.builder()
                .client(client)
                .annonce(annonce)
                .message(dto.getMessage())
                .dateVisite(dto.getDateVisite())
                .heureVisite(dto.getHeureVisite())
                .statut(StatutVisite.EN_ATTENTE)
                .build();

        demande = demandeVisiteRepository.save(demande);
        return toDto(demande);
    }

    @Override
    public List<DemandeVisiteDto> getByClientId(Long clientId) {
        return demandeVisiteRepository.findByClientId(clientId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<DemandeVisiteDto> getByAnnonceId(Long annonceId) {
        return demandeVisiteRepository.findByAnnonceId(annonceId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<DemandeVisiteDto> getByAnnonceId(Long annonceId, Long utilisateurId, boolean admin) {
        Annonce annonce = annonceRepository.findById(annonceId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Annonce non trouvée"));
        // Sécurité : seul le propriétaire de l'annonce (ou l'administrateur) voit ses demandes de visite
        if (!admin && !annonce.getUtilisateur().getId().equals(utilisateurId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Cette annonce ne vous appartient pas");
        }
        return getByAnnonceId(annonceId);
    }

    @Override
    public DemandeVisiteDto accepter(Long id, Long proprietaireId) {
        DemandeVisite demande = demandeVisiteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande de visite non trouvée avec l'id: " + id));

        // Verify the proprietaire owns the annonce
        if (!demande.getAnnonce().getUtilisateur().getId().equals(proprietaireId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à gérer cette demande de visite");
        }

        if (demande.getStatut() != StatutVisite.EN_ATTENTE) {
            throw new RuntimeException("Seules les demandes en attente peuvent être acceptées");
        }

        demande.setStatut(StatutVisite.ACCEPTEE);
        demande = demandeVisiteRepository.save(demande);
        return toDto(demande);
    }

    @Override
    public DemandeVisiteDto refuser(Long id, Long proprietaireId) {
        DemandeVisite demande = demandeVisiteRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Demande de visite non trouvée avec l'id: " + id));

        if (!demande.getAnnonce().getUtilisateur().getId().equals(proprietaireId)) {
            throw new RuntimeException("Vous n'êtes pas autorisé à gérer cette demande de visite");
        }

        if (demande.getStatut() != StatutVisite.EN_ATTENTE) {
            throw new RuntimeException("Seules les demandes en attente peuvent être refusées");
        }

        demande.setStatut(StatutVisite.REFUSEE);
        demande = demandeVisiteRepository.save(demande);
        return toDto(demande);
    }

    @Override
    public List<DemandeVisiteDto> getByProprietaireId(Long proprietaireId) {
        return demandeVisiteRepository.findByAnnonceUtilisateurId(proprietaireId).stream()
                .map(this::toDto)
                .toList();
    }

    private DemandeVisiteDto toDto(DemandeVisite demande) {
        return DemandeVisiteDto.builder()
                .id(demande.getId())
                .clientId(demande.getClient().getId())
                .clientNom(demande.getClient().getPrenom() + " " + demande.getClient().getNom())
                .annonceId(demande.getAnnonce().getId())
                .annonceTitre(demande.getAnnonce().getTitre())
                .message(demande.getMessage())
                .dateVisite(demande.getDateVisite())
                .heureVisite(demande.getHeureVisite())
                .statut(demande.getStatut())
                .dateCreation(demande.getDateCreation())
                .build();
    }
}
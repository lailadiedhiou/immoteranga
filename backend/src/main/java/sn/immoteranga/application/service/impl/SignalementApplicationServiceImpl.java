package sn.immoteranga.application.service.impl;

import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.SignalementDto;
import sn.immoteranga.application.dto.SignalementRequestDto;
import sn.immoteranga.application.service.SignalementApplicationService;
import sn.immoteranga.domain.enums.StatutSignalement;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.Signalement;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.SignalementRepositoryPort;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SignalementApplicationServiceImpl implements SignalementApplicationService {

    private final SignalementRepositoryPort signalementRepository;
    private final UtilisateurRepositoryPort utilisateurRepository;
    private final AnnonceRepositoryPort annonceRepository;

    public SignalementApplicationServiceImpl(SignalementRepositoryPort signalementRepository,
                                               UtilisateurRepositoryPort utilisateurRepository,
                                               AnnonceRepositoryPort annonceRepository) {
        this.signalementRepository = signalementRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.annonceRepository = annonceRepository;
    }

    @Override
    public SignalementDto signaler(SignalementRequestDto dto, Long utilisateurId) {
        Utilisateur utilisateur = utilisateurRepository.findById(utilisateurId)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + utilisateurId));

        Annonce annonce = annonceRepository.findById(dto.getAnnonceId())
                .orElseThrow(() -> new RuntimeException("Annonce non trouvée avec l'id: " + dto.getAnnonceId()));

        // A user cannot report their own listing
        if (annonce.getUtilisateur().getId().equals(utilisateurId)) {
            throw new RuntimeException("Vous ne pouvez pas signaler votre propre annonce");
        }

        Signalement signalement = Signalement.builder()
                .utilisateur(utilisateur)
                .annonce(annonce)
                .motif(dto.getMotif())
                .description(dto.getDescription())
                .statut(StatutSignalement.EN_ATTENTE)
                .build();

        signalement = signalementRepository.save(signalement);
        return toDto(signalement);
    }

    @Override
    public List<SignalementDto> getAll() {
        return signalementRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<SignalementDto> getByUtilisateurId(Long utilisateurId) {
        return signalementRepository.findByUtilisateurId(utilisateurId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<SignalementDto> getByAnnonceId(Long annonceId) {
        return signalementRepository.findByAnnonceId(annonceId).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public SignalementDto traiter(Long id) {
        Signalement signalement = signalementRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Signalement non trouvé avec l'id: " + id));

        if (signalement.getStatut() == StatutSignalement.TRAITE) {
            throw new RuntimeException("Ce signalement a déjà été traité");
        }

        signalement.setStatut(StatutSignalement.TRAITE);
        signalement.setDateTraitement(LocalDateTime.now());
        signalement = signalementRepository.save(signalement);
        return toDto(signalement);
    }

    @Override
    public long countByStatut(StatutSignalement statut) {
        return signalementRepository.countByStatut(statut);
    }

    private SignalementDto toDto(Signalement signalement) {
        return SignalementDto.builder()
                .id(signalement.getId())
                .utilisateurId(signalement.getUtilisateur().getId())
                .signalantId(signalement.getUtilisateur().getId())
                .utilisateurNom(signalement.getUtilisateur().getPrenom() + " " + signalement.getUtilisateur().getNom())
                .annonceId(signalement.getAnnonce().getId())
                .annonceTitre(signalement.getAnnonce().getTitre())
                .motif(signalement.getMotif())
                .description(signalement.getDescription())
                .statut(signalement.getStatut())
                .dateCreation(signalement.getDateCreation())
                .build();
    }
}

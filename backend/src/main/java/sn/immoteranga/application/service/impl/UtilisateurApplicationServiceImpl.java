package sn.immoteranga.application.service.impl;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.ChangePasswordDto;
import sn.immoteranga.application.dto.UtilisateurDto;
import sn.immoteranga.application.dto.UtilisateurUpdateDto;
import sn.immoteranga.application.service.UtilisateurApplicationService;
import sn.immoteranga.domain.enums.Role;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@Service
public class UtilisateurApplicationServiceImpl implements UtilisateurApplicationService {

    private final UtilisateurRepositoryPort utilisateurRepository;
    private final BCryptPasswordEncoder passwordEncoder;

    public UtilisateurApplicationServiceImpl(UtilisateurRepositoryPort utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Override
    public UtilisateurDto getById(Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + id));
        return toDto(utilisateur);
    }

    @Override
    public UtilisateurDto update(Long id, UtilisateurUpdateDto dto) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + id));

        if (dto.getPrenom() != null) {
            utilisateur.setPrenom(dto.getPrenom());
        }
        if (dto.getNom() != null) {
            utilisateur.setNom(dto.getNom());
        }
        if (dto.getTelephone() != null) {
            utilisateur.setTelephone(dto.getTelephone());
        }
        if (dto.getAdresse() != null) {
            utilisateur.setAdresse(dto.getAdresse());
        }
        if (dto.getNomAgence() != null) {
            utilisateur.setNomAgence(dto.getNomAgence());
        }

        utilisateur = utilisateurRepository.save(utilisateur);
        return toDto(utilisateur);
    }

    @Override
    public void updatePassword(Long id, ChangePasswordDto dto) {
        if (!dto.getNouveauMotDePasse().equals(dto.getConfirmationMotDePasse())) {
            throw new RuntimeException("Le nouveau mot de passe et la confirmation ne correspondent pas");
        }

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + id));

        if (!passwordEncoder.matches(dto.getAncienMotDePasse(), utilisateur.getMotDePasse())) {
            throw new RuntimeException("L'ancien mot de passe est incorrect");
        }

        utilisateur.setMotDePasse(passwordEncoder.encode(dto.getNouveauMotDePasse()));
        utilisateurRepository.save(utilisateur);
    }

    @Override
    public void deleteById(Long id) {
        if (!utilisateurRepository.findById(id).isPresent()) {
            throw new RuntimeException("Utilisateur non trouvé avec l'id: " + id);
        }
        utilisateurRepository.deleteById(id);
    }

    @Override
    public List<UtilisateurDto> findAll() {
        return utilisateurRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public List<UtilisateurDto> findByRole(Role role) {
        return utilisateurRepository.findByRole(role).stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    public UtilisateurDto toggleActif(Long id) {
        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur non trouvé avec l'id: " + id));
        utilisateur.setActif(!utilisateur.getActif());
        utilisateur = utilisateurRepository.save(utilisateur);
        return toDto(utilisateur);
    }

    private UtilisateurDto toDto(Utilisateur utilisateur) {
        return UtilisateurDto.builder()
                .id(utilisateur.getId())
                .prenom(utilisateur.getPrenom())
                .nom(utilisateur.getNom())
                .email(utilisateur.getEmail())
                .telephone(utilisateur.getTelephone())
                .role(utilisateur.getRole())
                .adresse(utilisateur.getAdresse())
                .nomAgence(utilisateur.getNomAgence())
                .actif(utilisateur.getActif())
                .dateCreation(utilisateur.getDateCreation())
                .build();
    }
}

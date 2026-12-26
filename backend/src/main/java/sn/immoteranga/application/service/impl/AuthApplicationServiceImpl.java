package sn.immoteranga.application.service.impl;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import sn.immoteranga.infrastructure.security.JwtTokenProvider;
import sn.immoteranga.application.dto.AuthRequestDto;
import sn.immoteranga.application.dto.AuthResponseDto;
import sn.immoteranga.application.dto.InscriptionRequestDto;
import sn.immoteranga.application.dto.UtilisateurDto;
import sn.immoteranga.application.service.AuthApplicationService;
import sn.immoteranga.domain.enums.Role;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

@Service
public class AuthApplicationServiceImpl implements AuthApplicationService {

    private final UtilisateurRepositoryPort utilisateurRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    public AuthApplicationServiceImpl(UtilisateurRepositoryPort utilisateurRepository, JwtTokenProvider jwtTokenProvider) {
        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = new BCryptPasswordEncoder();
        this.jwtTokenProvider = jwtTokenProvider;
    }

    @Override
    public UtilisateurDto inscription(InscriptionRequestDto request) {
        // Sécurité : le rôle ADMIN ne peut jamais être choisi à l'inscription publique
        if (request.getRole() == Role.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Le rôle ADMIN ne peut pas être choisi à l'inscription");
        }

        if (utilisateurRepository.existsByEmail(request.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Un utilisateur avec cet email existe déjà");
        }

        // Validate that nomAgence is provided for AGENCE role
        if (request.getRole() == Role.AGENCE && (request.getNomAgence() == null || request.getNomAgence().isBlank())) {
            throw new RuntimeException("Le nom de l'agence est obligatoire pour le rôle AGENCE");
        }

        Utilisateur utilisateur = Utilisateur.builder()
                .prenom(request.getPrenom())
                .nom(request.getNom())
                .email(request.getEmail())
                .motDePasse(passwordEncoder.encode(request.getMotDePasse()))
                .telephone(request.getTelephone())
                .role(request.getRole())
                .adresse(request.getAdresse())
                .nomAgence(request.getNomAgence())
                .actif(true)
                .build();

        utilisateur = utilisateurRepository.save(utilisateur);
        return toDto(utilisateur);
    }

    @Override
    public AuthResponseDto connexion(AuthRequestDto request) {
        Utilisateur utilisateur = utilisateurRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect"));

        if (!passwordEncoder.matches(request.getMotDePasse(), utilisateur.getMotDePasse())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Email ou mot de passe incorrect");
        }

        if (!utilisateur.getActif()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Votre compte a été désactivé. Veuillez contacter l'administrateur.");
        }

        String token = jwtTokenProvider.generateToken(utilisateur);

        return AuthResponseDto.builder()
                .token(token)
                .type("Bearer")
                .userId(utilisateur.getId())
                .email(utilisateur.getEmail())
                .role(utilisateur.getRole())
                .prenom(utilisateur.getPrenom())
                .nom(utilisateur.getNom())
                .build();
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
package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import sn.immoteranga.application.dto.DemandeVisiteDto;
import sn.immoteranga.application.dto.DemandeVisiteRequestDto;
import sn.immoteranga.application.service.VisiteApplicationService;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@RestController
@RequestMapping("/api/visites")
@RequiredArgsConstructor
@Tag(name = "Visites", description = "Gestion des demandes de visite")
public class VisiteController {

    private final VisiteApplicationService visiteApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;

    @PostMapping
    @Operation(summary = "Créer une demande de visite", description = "Un client crée une demande de visite pour une annonce")
    public ResponseEntity<DemandeVisiteDto> createDemande(@Valid @RequestBody DemandeVisiteRequestDto dto,
                                                          @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        DemandeVisiteDto created = visiteApplicationService.createDemande(dto, utilisateur.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/mes-demandes")
    @Operation(summary = "Mes demandes de visite", description = "Retourne les demandes de visite du client connecté")
    public ResponseEntity<List<DemandeVisiteDto>> getMesDemandes(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(visiteApplicationService.getByClientId(utilisateur.getId()));
    }

    @GetMapping("/mes-annonces/visites")
    @Operation(summary = "Visites sur mes annonces", description = "Retourne les demandes de visite pour les annonces du propriétaire/agence")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<List<DemandeVisiteDto>> getVisitesMesAnnonces(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(visiteApplicationService.getByProprietaireId(utilisateur.getId()));
    }

    @PutMapping("/{id}/accepter")
    @Operation(summary = "Accepter une demande", description = "Accepte une demande de visite (propriétaire/agence)")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<DemandeVisiteDto> accepter(@PathVariable Long id,
                                                     @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(visiteApplicationService.accepter(id, utilisateur.getId()));
    }

    @PutMapping("/{id}/refuser")
    @Operation(summary = "Refuser une demande", description = "Refuse une demande de visite (propriétaire/agence)")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<DemandeVisiteDto> refuser(@PathVariable Long id,
                                                    @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(visiteApplicationService.refuser(id, utilisateur.getId()));
    }

    @GetMapping("/annonce/{annonceId}")
    @Operation(summary = "Visites par annonce", description = "Retourne les demandes de visite pour une annonce (propriétaire/agence)")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE', 'ADMIN')")
    public ResponseEntity<List<DemandeVisiteDto>> getByAnnonce(@PathVariable Long annonceId,
                                                               @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        boolean admin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        return ResponseEntity.ok(visiteApplicationService.getByAnnonceId(annonceId, utilisateur.getId(), admin));
    }
}

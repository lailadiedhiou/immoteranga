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
import sn.immoteranga.application.dto.SignalementDto;
import sn.immoteranga.application.dto.SignalementRequestDto;
import sn.immoteranga.application.service.SignalementApplicationService;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@RestController
@RequestMapping("/api/signalements")
@RequiredArgsConstructor
@Tag(name = "Signalements", description = "Gestion des signalements")
public class SignalementController {

    private final SignalementApplicationService signalementApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;

    @PostMapping
    @Operation(summary = "Signaler une annonce", description = "Crée un signalement pour une annonce")
    public ResponseEntity<SignalementDto> signaler(@Valid @RequestBody SignalementRequestDto dto,
                                                   @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        SignalementDto created = signalementApplicationService.signaler(dto, utilisateur.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @Operation(summary = "Lister tous les signalements", description = "Retourne tous les signalements (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SignalementDto>> getAll() {
        return ResponseEntity.ok(signalementApplicationService.getAll());
    }

    @GetMapping("/mes-signalements")
    @Operation(summary = "Lister mes signalements", description = "Retourne les signalements du client connecté")
    public ResponseEntity<List<SignalementDto>> getMyReports(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(signalementApplicationService.getByUtilisateurId(utilisateur.getId()));
    }

    @GetMapping("/annonce/{annonceId}")
    @Operation(summary = "Signalements par annonce", description = "Retourne les signalements pour une annonce (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<SignalementDto>> getByAnnonce(@PathVariable Long annonceId) {
        return ResponseEntity.ok(signalementApplicationService.getByAnnonceId(annonceId));
    }

    @PutMapping("/{id}/traiter")
    @Operation(summary = "Traiter un signalement", description = "Marque un signalement comme traité (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SignalementDto> traiter(@PathVariable Long id) {
        return ResponseEntity.ok(signalementApplicationService.traiter(id));
    }
}

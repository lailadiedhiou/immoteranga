package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import sn.immoteranga.application.dto.DashboardAdminDto;
import sn.immoteranga.application.dto.DashboardProprietaireDto;
import sn.immoteranga.application.dto.StatistiquesPubliquesDto;
import sn.immoteranga.application.service.DashboardApplicationService;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Tableaux de bord statistiques")
public class DashboardController {

    private final DashboardApplicationService dashboardApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;

    @GetMapping("/admin")
    @Operation(summary = "Dashboard administrateur", description = "Retourne les statistiques globales de la plateforme")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardAdminDto> getAdminDashboard() {
        return ResponseEntity.ok(dashboardApplicationService.getAdminDashboard());
    }

    @GetMapping("/public")
    @Operation(summary = "Statistiques publiques", description = "Chiffres cles affiches sur la page d'accueil (accessible sans connexion)")
    public ResponseEntity<StatistiquesPubliquesDto> getStatistiquesPubliques() {
        return ResponseEntity.ok(dashboardApplicationService.getStatistiquesPubliques());
    }

    @GetMapping("/proprietaire")
    @Operation(summary = "Dashboard propriétaire", description = "Retourne les statistiques du propriétaire/agence connecté")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<DashboardProprietaireDto> getProprietaireDashboard(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(dashboardApplicationService.getProprietaireDashboard(utilisateur.getId()));
    }
}

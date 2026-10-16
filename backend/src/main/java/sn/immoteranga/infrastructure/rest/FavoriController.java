package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import sn.immoteranga.application.dto.FavoriDto;
import sn.immoteranga.application.service.FavoriApplicationService;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@RestController
@RequestMapping("/api/favoris")
@RequiredArgsConstructor
@Tag(name = "Favoris", description = "Gestion des favoris")
public class FavoriController {

    private final FavoriApplicationService favoriApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;

    @GetMapping
    @Operation(summary = "Lister mes favoris", description = "Retourne tous les favoris de l'utilisateur connecté")
    public ResponseEntity<List<FavoriDto>> getMyFavoris(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(favoriApplicationService.getByUtilisateurId(utilisateur.getId()));
    }

    @PostMapping
    @Operation(summary = "Ajouter un favori", description = "Ajoute une annonce aux favoris")
    public ResponseEntity<FavoriDto> addFavori(@RequestParam Long annonceId,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(favoriApplicationService.add(utilisateur.getId(), annonceId));
    }

    @DeleteMapping("/{annonceId}")
    @Operation(summary = "Retirer un favori", description = "Retire une annonce des favoris")
    public ResponseEntity<Void> removeFavori(@PathVariable Long annonceId,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        favoriApplicationService.remove(utilisateur.getId(), annonceId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/check/{annonceId}")
    @Operation(summary = "Vérifier si favori", description = "Vérifie si une annonce est dans les favoris de l'utilisateur")
    public ResponseEntity<Boolean> checkFavori(@PathVariable Long annonceId,
                                               @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(favoriApplicationService.isFavori(utilisateur.getId(), annonceId));
    }
}

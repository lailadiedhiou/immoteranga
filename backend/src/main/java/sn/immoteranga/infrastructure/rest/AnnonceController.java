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
import org.springframework.web.server.ResponseStatusException;
import sn.immoteranga.application.dto.AnnonceDto;
import sn.immoteranga.application.dto.AnnonceRequestDto;
import sn.immoteranga.application.dto.AnnonceUpdateDto;
import sn.immoteranga.application.service.AnnonceApplicationService;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.enums.TypeBien;
import sn.immoteranga.domain.enums.TypeOperation;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

import java.util.List;

@RestController
@RequestMapping("/api/annonces")
@RequiredArgsConstructor
@Tag(name = "Annonces", description = "Gestion des annonces immobilières")
public class AnnonceController {

    private final AnnonceApplicationService annonceApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;

    @PostMapping
    @Operation(summary = "Créer une annonce", description = "Crée une nouvelle annonce immobilière")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<AnnonceDto> create(@Valid @RequestBody AnnonceRequestDto dto,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        AnnonceDto created = annonceApplicationService.create(dto, utilisateur.getId());
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/public")
    @Operation(summary = "Lister les annonces publiques", description = "Retourne toutes les annonces validées et disponibles")
    public ResponseEntity<List<AnnonceDto>> getValidatedAnnonces() {
        return ResponseEntity.ok(annonceApplicationService.getValidatedAnnonces());
    }

    @GetMapping("/public/{id}")
    @Operation(summary = "Détail d'une annonce publique", description = "Retourne les détails d'une annonce par son ID")
    public ResponseEntity<AnnonceDto> getPublicAnnonce(@PathVariable Long id,
                                                       @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(annonceVisible(annonceApplicationService.getById(id), userDetails));
    }

    @GetMapping("/public/search")
    @Operation(summary = "Rechercher des annonces", description = "Recherche dynamique avec filtres multiples")
    public ResponseEntity<List<AnnonceDto>> search(
            @RequestParam(required = false) TypeBien typeBien,
            @RequestParam(required = false) TypeOperation typeOperation,
            @RequestParam(required = false) String ville,
            @RequestParam(required = false) String quartier,
            @RequestParam(required = false) Double prixMin,
            @RequestParam(required = false) Double prixMax,
            @RequestParam(required = false) Double superficieMin,
            @RequestParam(required = false) Double superficieMax,
            @RequestParam(required = false) Integer piecesMin,
            @RequestParam(required = false) Integer piecesMax,
            @RequestParam(required = false, defaultValue = "recent") String tri) {
        return ResponseEntity.ok(annonceApplicationService.search(
                typeBien, typeOperation, ville, quartier,
                prixMin, prixMax, superficieMin, superficieMax,
                piecesMin, piecesMax, tri));
    }

    @GetMapping("/mes-annonces")
    @Operation(summary = "Mes annonces", description = "Retourne les annonces de l'utilisateur connecté")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE')")
    public ResponseEntity<List<AnnonceDto>> getMyAnnonces(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(annonceApplicationService.getByUtilisateurId(utilisateur.getId()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Détail d'une annonce", description = "Retourne les détails d'une annonce par son ID")
    public ResponseEntity<AnnonceDto> getById(@PathVariable Long id,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(annonceVisible(annonceApplicationService.getById(id), userDetails));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une annonce", description = "Met à jour une annonce existante")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE', 'ADMIN')")
    public ResponseEntity<AnnonceDto> update(@PathVariable Long id,
                                             @Valid @RequestBody AnnonceUpdateDto dto,
                                             @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        return ResponseEntity.ok(annonceApplicationService.update(id, dto, utilisateur.getId()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une annonce", description = "Supprime une annonce par son ID")
    @PreAuthorize("hasAnyRole('PROPRIETAIRE', 'AGENCE', 'ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id,
                                       @AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        annonceApplicationService.delete(id, utilisateur.getId());
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/valider")
    @Operation(summary = "Valider une annonce", description = "Valide une annonce en attente (admin uniquement)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnnonceDto> valider(@PathVariable Long id) {
        return ResponseEntity.ok(annonceApplicationService.valider(id));
    }

    @PutMapping("/{id}/rejeter")
    @Operation(summary = "Rejeter une annonce", description = "Rejette une annonce (admin uniquement)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<AnnonceDto> rejeter(@PathVariable Long id) {
        return ResponseEntity.ok(annonceApplicationService.rejeter(id));
    }

    @GetMapping("/admin/en-attente")
    @Operation(summary = "Annonces en attente", description = "Retourne toutes les annonces en attente de validation (admin uniquement)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AnnonceDto>> getAnnoncesEnAttente() {
        return ResponseEntity.ok(annonceApplicationService.getAnnoncesEnAttente());
    }

    // Sécurité : une annonce non validée n'est visible que par son propriétaire et l'administrateur.
    // userDetails vaut null pour un visiteur non connecté.
    private AnnonceDto annonceVisible(AnnonceDto dto, UserDetails userDetails) {
        if (dto.getStatutValidation() == StatutValidation.VALIDEE) {
            return dto;
        }
        boolean admin = userDetails != null && userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean proprietaire = userDetails != null && dto.getUtilisateurEmail() != null
                && dto.getUtilisateurEmail().equalsIgnoreCase(userDetails.getUsername());
        if (!admin && !proprietaire) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Annonce non trouvée");
        }
        return dto;
    }
}

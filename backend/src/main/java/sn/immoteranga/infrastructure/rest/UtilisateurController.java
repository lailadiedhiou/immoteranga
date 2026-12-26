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
import sn.immoteranga.application.dto.ChangePasswordDto;
import sn.immoteranga.application.dto.UtilisateurDto;
import sn.immoteranga.application.dto.UtilisateurUpdateDto;
import sn.immoteranga.application.service.UtilisateurApplicationService;
import sn.immoteranga.domain.enums.Role;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@RequiredArgsConstructor
@Tag(name = "Utilisateurs", description = "Gestion des utilisateurs")
public class UtilisateurController {

    private final UtilisateurApplicationService utilisateurApplicationService;

    @GetMapping
    @Operation(summary = "Lister tous les utilisateurs", description = "Retourne la liste de tous les utilisateurs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UtilisateurDto>> findAll() {
        return ResponseEntity.ok(utilisateurApplicationService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Récupérer un utilisateur par ID", description = "Retourne les détails d'un utilisateur")
    public ResponseEntity<UtilisateurDto> getById(@PathVariable Long id,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        UtilisateurDto dto = utilisateurApplicationService.getById(id);
        if (!estSoiOuAdmin(dto, userDetails)) {
            // Un autre utilisateur ne voit que les informations publiques (pas d'e-mail, téléphone, adresse)
            dto = UtilisateurDto.builder()
                    .id(dto.getId()).prenom(dto.getPrenom()).nom(dto.getNom())
                    .role(dto.getRole()).nomAgence(dto.getNomAgence()).build();
        }
        return ResponseEntity.ok(dto);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour un utilisateur", description = "Met à jour les informations d'un utilisateur")
    public ResponseEntity<UtilisateurDto> update(@PathVariable Long id,
                                                  @Valid @RequestBody UtilisateurUpdateDto dto,
                                                  @AuthenticationPrincipal UserDetails userDetails) {
        // Sécurité : on ne modifie que son propre profil (sauf ADMIN)
        if (!estSoiOuAdmin(utilisateurApplicationService.getById(id), userDetails)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous ne pouvez modifier que votre propre profil");
        }
        return ResponseEntity.ok(utilisateurApplicationService.update(id, dto));
    }

    @PutMapping("/{id}/password")
    @Operation(summary = "Changer le mot de passe", description = "Permet à un utilisateur de changer son mot de passe")
    public ResponseEntity<Void> updatePassword(@PathVariable Long id,
                                                @Valid @RequestBody ChangePasswordDto dto,
                                                @AuthenticationPrincipal UserDetails userDetails) {
        // Sécurité : seul le propriétaire du compte peut changer son mot de passe
        UtilisateurDto cible = utilisateurApplicationService.getById(id);
        if (cible.getEmail() == null || !cible.getEmail().equalsIgnoreCase(userDetails.getUsername())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous ne pouvez changer que votre propre mot de passe");
        }
        utilisateurApplicationService.updatePassword(id, dto);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer un utilisateur", description = "Supprime un utilisateur par son ID")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteById(@PathVariable Long id) {
        utilisateurApplicationService.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/role/{role}")
    @Operation(summary = "Filtrer par rôle", description = "Retourne la liste des utilisateurs par rôle")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<UtilisateurDto>> findByRole(@PathVariable Role role) {
        return ResponseEntity.ok(utilisateurApplicationService.findByRole(role));
    }

    @PutMapping("/{id}/toggle-actif")
    @Operation(summary = "Activer/désactiver un utilisateur", description = "Inverse le statut actif d'un utilisateur (admin uniquement)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<UtilisateurDto> toggleActif(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurApplicationService.toggleActif(id));
    }

    private boolean estSoiOuAdmin(UtilisateurDto cible, UserDetails userDetails) {
        boolean admin = userDetails.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean soiMeme = cible.getEmail() != null && cible.getEmail().equalsIgnoreCase(userDetails.getUsername());
        return admin || soiMeme;
    }
}

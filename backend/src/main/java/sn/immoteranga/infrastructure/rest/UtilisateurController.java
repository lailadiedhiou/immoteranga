package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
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
    public ResponseEntity<UtilisateurDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(utilisateurApplicationService.getById(id));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour un utilisateur", description = "Met à jour les informations d'un utilisateur")
    public ResponseEntity<UtilisateurDto> update(@PathVariable Long id,
                                                  @Valid @RequestBody UtilisateurUpdateDto dto) {
        return ResponseEntity.ok(utilisateurApplicationService.update(id, dto));
    }

    @PutMapping("/{id}/password")
    @Operation(summary = "Changer le mot de passe", description = "Permet à un utilisateur de changer son mot de passe")
    public ResponseEntity<Void> updatePassword(@PathVariable Long id,
                                                @Valid @RequestBody ChangePasswordDto dto) {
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
}

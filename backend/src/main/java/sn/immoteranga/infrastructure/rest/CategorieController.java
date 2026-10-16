package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import sn.immoteranga.application.dto.CategorieBienDto;
import sn.immoteranga.application.service.CategorieApplicationService;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
@Tag(name = "Catégories", description = "Gestion des catégories de biens")
public class CategorieController {

    private final CategorieApplicationService categorieApplicationService;

    @GetMapping
    @Operation(summary = "Lister les catégories", description = "Retourne toutes les catégories de biens")
    public ResponseEntity<List<CategorieBienDto>> findAll() {
        return ResponseEntity.ok(categorieApplicationService.findAll());
    }

    @PostMapping
    @Operation(summary = "Créer une catégorie", description = "Crée une nouvelle catégorie (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategorieBienDto> create(@Valid @RequestBody CategorieBienDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categorieApplicationService.create(dto));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Mettre à jour une catégorie", description = "Met à jour une catégorie existante (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<CategorieBienDto> update(@PathVariable Long id,
                                                   @Valid @RequestBody CategorieBienDto dto) {
        return ResponseEntity.ok(categorieApplicationService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Supprimer une catégorie", description = "Supprime une catégorie (admin)")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        categorieApplicationService.delete(id);
        return ResponseEntity.noContent().build();
    }
}

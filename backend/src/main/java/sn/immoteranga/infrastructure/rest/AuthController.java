package sn.immoteranga.infrastructure.rest;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import sn.immoteranga.application.dto.AuthRequestDto;
import sn.immoteranga.application.dto.AuthResponseDto;
import sn.immoteranga.application.dto.InscriptionRequestDto;
import sn.immoteranga.application.dto.UtilisateurDto;
import sn.immoteranga.application.service.AuthApplicationService;
import org.springframework.security.crypto.password.PasswordEncoder;
import sn.immoteranga.application.service.UtilisateurApplicationService;
import sn.immoteranga.domain.model.Utilisateur;
import sn.immoteranga.domain.repository.UtilisateurRepositoryPort;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentification", description = "Endpoints d'inscription et de connexion")
public class AuthController {

    private final AuthApplicationService authApplicationService;
    private final UtilisateurApplicationService utilisateurApplicationService;
    private final UtilisateurRepositoryPort utilisateurRepositoryPort;
    private final PasswordEncoder passwordEncoder;

    @PostMapping("/inscription")
    @Operation(summary = "Inscrire un nouvel utilisateur", description = "Crée un compte et retourne les informations de l'utilisateur")
    public ResponseEntity<UtilisateurDto> inscription(@Valid @RequestBody InscriptionRequestDto request) {
        UtilisateurDto dto = authApplicationService.inscription(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @PostMapping("/connexion")
    @Operation(summary = "Connexion d'un utilisateur", description = "Authentifie un utilisateur et retourne un token JWT")
    public ResponseEntity<AuthResponseDto> connexion(@Valid @RequestBody AuthRequestDto request) {
        AuthResponseDto response = authApplicationService.connexion(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/hash")
    public ResponseEntity<String> hash(@RequestParam("pw") String pw) {
        return ResponseEntity.ok(passwordEncoder.encode(pw));
    }

    @GetMapping("/me")
    @Operation(summary = "Utilisateur courant", description = "Retourne les informations de l'utilisateur authentifié")
    public ResponseEntity<UtilisateurDto> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        Utilisateur utilisateur = utilisateurRepositoryPort.findByEmail(userDetails.getUsername())
                .orElseThrow();
        UtilisateurDto dto = utilisateurApplicationService.getById(utilisateur.getId());
        return ResponseEntity.ok(dto);
    }
}

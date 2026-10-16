package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.AuthRequestDto;
import sn.immoteranga.application.dto.AuthResponseDto;
import sn.immoteranga.application.dto.InscriptionRequestDto;
import sn.immoteranga.application.dto.UtilisateurDto;

public interface AuthApplicationService {

    /**
     * Inscrit un nouvel utilisateur et retourne ses informations.
     */
    UtilisateurDto inscription(InscriptionRequestDto request);

    /**
     * Authentifie un utilisateur et retourne un token JWT.
     */
    AuthResponseDto connexion(AuthRequestDto request);
}
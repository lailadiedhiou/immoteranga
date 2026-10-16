package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.ChangePasswordDto;
import sn.immoteranga.application.dto.UtilisateurDto;
import sn.immoteranga.application.dto.UtilisateurUpdateDto;
import sn.immoteranga.domain.enums.Role;

import java.util.List;

public interface UtilisateurApplicationService {

    UtilisateurDto getById(Long id);

    UtilisateurDto update(Long id, UtilisateurUpdateDto dto);

    void updatePassword(Long id, ChangePasswordDto dto);

    void deleteById(Long id);

    List<UtilisateurDto> findAll();

    List<UtilisateurDto> findByRole(Role role);

    UtilisateurDto toggleActif(Long id);
}

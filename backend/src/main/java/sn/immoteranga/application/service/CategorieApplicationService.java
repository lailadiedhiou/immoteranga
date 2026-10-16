package sn.immoteranga.application.service;

import sn.immoteranga.application.dto.CategorieBienDto;

import java.util.List;

public interface CategorieApplicationService {

    CategorieBienDto create(CategorieBienDto dto);

    CategorieBienDto update(Long id, CategorieBienDto dto);

    void delete(Long id);

    List<CategorieBienDto> findAll();

    CategorieBienDto getById(Long id);
}
package sn.immoteranga.application.service.impl;

import org.springframework.stereotype.Service;
import sn.immoteranga.application.dto.CategorieBienDto;
import sn.immoteranga.application.service.CategorieApplicationService;
import sn.immoteranga.domain.model.Annonce;
import sn.immoteranga.domain.model.CategorieBien;
import sn.immoteranga.domain.enums.StatutValidation;
import sn.immoteranga.domain.repository.AnnonceRepositoryPort;
import sn.immoteranga.domain.repository.CategorieBienRepositoryPort;

import java.util.List;

@Service
public class CategorieApplicationServiceImpl implements CategorieApplicationService {

    private final CategorieBienRepositoryPort categorieRepository;
    private final AnnonceRepositoryPort annonceRepository;

    public CategorieApplicationServiceImpl(CategorieBienRepositoryPort categorieRepository,
                                            AnnonceRepositoryPort annonceRepository) {
        this.categorieRepository = categorieRepository;
        this.annonceRepository = annonceRepository;
    }

    @Override
    public CategorieBienDto create(CategorieBienDto dto) {
        CategorieBien categorie = CategorieBien.builder()
                .nom(dto.getNom())
                .description(dto.getDescription())
                .build();

        categorie = categorieRepository.save(categorie);
        return toDto(categorie);
    }

    @Override
    public CategorieBienDto update(Long id, CategorieBienDto dto) {
        CategorieBien categorie = categorieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée avec l'id: " + id));

        categorie.setNom(dto.getNom());
        categorie.setDescription(dto.getDescription());

        categorie = categorieRepository.save(categorie);
        return toDto(categorie);
    }

    @Override
    public void delete(Long id) {
        if (!categorieRepository.findById(id).isPresent()) {
            throw new RuntimeException("Catégorie non trouvée avec l'id: " + id);
        }
        categorieRepository.deleteById(id);
    }

    @Override
    public List<CategorieBienDto> findAll() {
        assignMissingCategories();
        return categorieRepository.findAll().stream()
                .map(this::toDto)
                .toList();
    }

    private void assignMissingCategories() {
        List<CategorieBien> categories = categorieRepository.findAll();
        for (Annonce annonce : annonceRepository.findAll()) {
            if (annonce.getCategorie() != null) {
                continue;
            }
            String expectedName = switch (annonce.getTypeBien()) {
                case APPARTEMENT -> "Appartement";
                case MAISON -> "Maison";
                case VILLA -> "Villa";
                case TERRAIN -> "Terrain";
                case BUREAU -> "Bureau";
                case LOCAL_COMMERCIAL -> "Local Commercial";
            };
            categories.stream()
                    .filter(categorie -> expectedName.equalsIgnoreCase(categorie.getNom()))
                    .findFirst()
                    .ifPresent(categorie -> {
                        annonce.setCategorie(categorie);
                        annonceRepository.save(annonce);
                    });
        }
    }

    @Override
    public CategorieBienDto getById(Long id) {
        CategorieBien categorie = categorieRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Catégorie non trouvée avec l'id: " + id));
        return toDto(categorie);
    }

    private CategorieBienDto toDto(CategorieBien categorie) {
        return CategorieBienDto.builder()
                .id(categorie.getId())
                .nom(categorie.getNom())
                .description(categorie.getDescription())
                .nombreAnnonces(annonceRepository.countByCategorieIdAndStatut(
                        categorie.getId(), StatutValidation.VALIDEE))
                .build();
    }
}

package sn.immoteranga.domain.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "categories_bien")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CategorieBien {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String nom;

    private String description;
}
package sn.immoteranga.domain.model;

import jakarta.persistence.*;
import lombok.*;
import sn.immoteranga.domain.enums.StatutVisite;

import java.time.LocalDateTime;

@Entity
@Table(name = "demandes_visite")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DemandeVisite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id", nullable = false)
    private Utilisateur client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "annonce_id", nullable = false)
    private Annonce annonce;

    @Column(columnDefinition = "TEXT")
    private String message;

    private String dateVisite;

    private String heureVisite;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private StatutVisite statut = StatutVisite.EN_ATTENTE;

    @Column(nullable = false, updatable = false)
    private LocalDateTime dateCreation;

    private LocalDateTime dateModification;

    @PrePersist
    protected void onCreate() {
        dateCreation = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        dateModification = LocalDateTime.now();
    }
}
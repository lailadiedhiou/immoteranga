package sn.immoteranga.application.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FavoriDto {

    private Long id;
    private AnnonceDto annonce;
    private LocalDateTime dateCreation;
}

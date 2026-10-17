-- Donnees de demonstration pour ImmoTeranga
-- Mot de passe par defaut : password123

-- UTILISATEURS
INSERT INTO utilisateurs (prenom, nom, email, mot_de_passe, telephone, role, adresse, nom_agence, actif, date_creation) VALUES
('Amadou', 'Diallo', 'amadou.diallo@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 77 123 45 67', 'CLIENT', 'Medina, Dakar', NULL, true, NOW()),
('Fatou', 'Ndiaye', 'fatou.ndiaye@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 78 234 56 78', 'CLIENT', 'Plateau, Dakar', NULL, true, NOW()),
('Ibrahima', 'Fall', 'ibrahima.fall@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 76 345 67 89', 'PROPRIETAIRE', 'Almadies, Dakar', NULL, true, NOW()),
('Aissatou', 'Sy', 'aissatou.sy@email.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 77 456 78 90', 'PROPRIETAIRE', 'Sacre-Coeur, Dakar', NULL, true, NOW()),
('Omar', 'Ba', 'omar.ba@agenceimmo.sn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 78 567 89 01', 'AGENCE', 'Point E, Dakar', 'Agence Ba Immobilier', true, NOW()),
('Mamadou', 'Diop', 'mamadou.diop@senegalimmo.sn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 76 678 90 12', 'AGENCE', 'Liberte, Dakar', 'Senegal Immobilier', true, NOW()),
('Admin', 'ImmoTeranga', 'admin@immoteranga.sn', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', '+221 33 800 00 00', 'ADMIN', 'Dakar', NULL, true, NOW()) ON DUPLICATE KEY UPDATE id=id;

-- ANNONCES
INSERT INTO annonces (titre, description, type_bien, type_operation, prix, superficie, nombre_pieces, nombre_chambres, ville, quartier, adresse, latitude, longitude, disponibilite, statut_validation, utilisateur_id, date_creation) VALUES
('Bel Appartement F3 a Dakar Plateau', 'Magnifique appartement F3 de 120m2 au coeur du Plateau, avec vue sur l''Atlantique. Sejour spacieux, cuisine equipee, 2 chambres, salle de bain moderne. Immeuble securise avec gardien et parking.', 'APPARTEMENT', 'LOCATION', 450000, 120, 3, 2, 'Dakar', 'Plateau', 'Avenue Hassan II, Plateau', 14.6937, -17.4441, 'DISPONIBLE', 'VALIDEE', 3, NOW()),
('Villa Moderne 5 Pieces Almadies', 'Superbe villa moderne de 300m2 avec jardin dans le quartier residentiel des Almadies. 5 pieces dont 4 chambres, grand sejour, cuisine americaine, 3 salles de bain, piscine, garage 2 voitures. Climatisation reversible.', 'VILLA', 'VENTE', 185000000, 300, 5, 4, 'Dakar', 'Almadies', 'Rue des Almadies', 14.7263, -17.4752, 'DISPONIBLE', 'VALIDEE', 3, NOW()),
('Terrain 500m2 a Diamniadio', 'Terrain viabilise de 500m2 situe dans la zone residentielle de Diamniadio. Tous les reseaux disponibles. Ideal pour construction maison familiale. Titre foncier disponible.', 'TERRAIN', 'VENTE', 25000000, 500, NULL, NULL, 'Dakar', 'Diamniadio', 'Zone residentielle A, Diamniadio', 14.6800, -17.2200, 'DISPONIBLE', 'VALIDEE', 4, NOW()),
('Bureau de 80m2 Centre-ville Dakar', 'Bureau professionnel de 80m2 dans immeuble neuf au centre-ville. Open space modulable, 2 bureaux fermes, salle de reunion, cuisine, sanitaires prives. Fibre optique, climatisation.', 'BUREAU', 'LOCATION', 350000, 80, 4, NULL, 'Dakar', 'Centre-ville', 'Avenue Georges Pompidou', 14.6920, -17.4460, 'DISPONIBLE', 'VALIDEE', 5, NOW()),
('Maison 4 Pieces Medina Dakar', 'Maison traditionnelle renovee de 4 pieces dans le quartier historique de la Medina. 3 chambres, sejour, cuisine, 2 salles de bain. Cour interieure avec veranda.', 'MAISON', 'VENTE', 65000000, 180, 4, 3, 'Dakar', 'Medina', 'Rue Blanchot, Medina', 14.6916, -17.4383, 'DISPONIBLE', 'VALIDEE', 4, NOW()),
('Local Commercial Sacre-Coeur', 'Local commercial de 150m2 sur axe passant a Sacre-Coeur. Vitrine de 10m lineaire, arriere-boutique, bureau, sanitaires. Ideal pour boutique ou restaurant.', 'LOCAL_COMMERCIAL', 'LOCATION', 600000, 150, NULL, NULL, 'Dakar', 'Sacre-Coeur', 'Route de Ngor, Sacre-Coeur', 14.7050, -17.4680, 'DISPONIBLE', 'VALIDEE', 5, NOW()),
('Appartement F2 Mermoz', 'Charmant appartement F2 de 65m2 a Mermoz. Sejour lumineux, cuisine americaine equipee, 1 chambre, salle de bain. Residence calme avec jardin et parking.', 'APPARTEMENT', 'LOCATION', 250000, 65, 2, 1, 'Dakar', 'Mermoz', 'Rue Mermoz', 14.7100, -17.4700, 'DISPONIBLE', 'VALIDEE', 3, NOW()),
('Villa de Standing Saly', 'Villa de prestige de 400m2 avec acces direct a la plage de Saly. 6 pieces dont 5 chambres suite, piscine a debordement, jardin paysager, terrasse panoramique.', 'VILLA', 'VENTE', 320000000, 400, 6, 5, 'Mbour', 'Saly', 'Route de la plage, Saly Portudal', 14.4080, -16.9500, 'DISPONIBLE', 'VALIDEE', 6, NOW()),
('Terrain Agricole 2 Hectares Thies', 'Terrain agricole de 2 hectares a 5km de Thies. Sol fertile adapte au maraichage. Puits disponible, cloture complete. Certificat d''exploitation en regle.', 'TERRAIN', 'VENTE', 15000000, 20000, NULL, NULL, 'Thies', 'Khirat', 'Route de Khirat, Thies', 14.7920, -16.9340, 'DISPONIBLE', 'VALIDEE', 4, NOW()),
('Studio Meuble Ouakam', 'Studio entierement meuble et equipe de 30m2 a Ouakam. Ideal pour jeune actif. Climatisation, wifi, machine a laver. Vue sur la mer.', 'APPARTEMENT', 'LOCATION', 120000, 30, 1, NULL, 'Dakar', 'Ouakam', 'Corniche des Almadies, Ouakam', 14.7330, -17.4830, 'DISPONIBLE', 'VALIDEE', 3, NOW()),
('Annonce en attente - Maison Rufisque', 'Maison de 3 pieces a Rufisque necessitant renovation. 2 chambres, sejour, cuisine, salle d''eau. Terrain de 200m2.', 'MAISON', 'VENTE', 35000000, 200, 3, 2, 'Rufisque', 'Centre-ville', 'Avenue Blaise Diagne, Rufisque', 14.7180, -17.2560, 'DISPONIBLE', 'EN_ATTENTE', 4, NOW()),
('Bureau Coworking Liberte', 'Espace de coworking de 200m2 dans le quartier dynamique de Liberte. 15 postes de travail, 2 salles de reunion, espace detente, cuisine partagee.', 'BUREAU', 'LOCATION', 800000, 200, 8, NULL, 'Dakar', 'Liberte', 'Rue de la Liberte', 14.6950, -17.4580, 'DISPONIBLE', 'EN_ATTENTE', 6, NOW()) ON DUPLICATE KEY UPDATE id=id;

-- PHOTOS
INSERT INTO photos (url, photo_principale, annonce_id) VALUES
('https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800', true, 1),
('https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800', false, 1),
('https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800', true, 2),
('https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800', false, 2),
('https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800', true, 3),
('https://images.unsplash.com/photo-1497366216548-37526070297c?w=800', true, 4),
('https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800', false, 4),
('https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800', true, 5),
('https://images.unsplash.com/photo-1582037928769-181f2644ecb4?w=800', true, 6),
('https://images.unsplash.com/photo-1536376072261-38c75010e6c9?w=800', true, 7),
('https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800', true, 8),
('https://images.unsplash.com/photo-1628624747186-a941c476b7ef?w=800', false, 8),
('https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=800', true, 9),
('https://images.unsplash.com/photo-1502672023488-70e25813eb80?w=800', true, 10),
('https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800', true, 11),
('https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800', true, 12) ON DUPLICATE KEY UPDATE id=id;

-- FAVORIS
INSERT INTO favoris (utilisateur_id, annonce_id, date_creation) VALUES
(1, 1, NOW()),
(1, 2, NOW()),
(1, 8, NOW()),
(2, 3, NOW()),
(2, 5, NOW()) ON DUPLICATE KEY UPDATE utilisateur_id=utilisateur_id;

-- DEMANDES DE VISITE
INSERT INTO demandes_visite (client_id, annonce_id, message, statut, date_creation) VALUES
(1, 1, 'Bonjour, je souhaiterais visiter cet appartement le week-end prochain.', 'EN_ATTENTE', NOW()),
(2, 2, 'Tres interesse par cette villa. Visite jeudi ou vendredi?', 'ACCEPTEE', NOW()),
(1, 5, 'Je souhaite voir cette maison. Merci de me contacter.', 'EN_ATTENTE', NOW()),
(2, 8, 'Villa de Saly : magnifique ! Visite avec mon epouse ce samedi.', 'TERMINEE', NOW()),
(1, 7, 'Appartement F2 Mermoz : disponible cette semaine pour une visite.', 'REFUSEE', NOW()) ON DUPLICATE KEY UPDATE client_id=client_id;

-- SIGNALEMENTS
INSERT INTO signalements (utilisateur_id, annonce_id, motif, description, statut, date_creation) VALUES
(2, 1, 'ANNONCE_SUSPECTE', 'Le prix semble trop bas pour un F3 au Plateau.', 'EN_ATTENTE', NOW()),
(1, 5, 'INFORMATIONS_INCORRECTES', 'Le bien est deja vendu mais l''annonce est toujours en ligne.', 'TRAITE', NOW()) ON DUPLICATE KEY UPDATE utilisateur_id=utilisateur_id;

-- CATEGORIES DE BIENS
INSERT INTO categories_bien (nom, description) VALUES
('Appartement', 'Logement dans un immeuble collectif'),
('Maison', 'Construction individuelle en dur'),
('Villa', 'Residence de standing avec jardin'),
('Terrain', 'Parcelle de terrain viabilisee ou non'),
('Bureau', 'Espace professionnel tertiaire'),
('Local Commercial', 'Espace destine a une activite commerciale') ON DUPLICATE KEY UPDATE id=id;
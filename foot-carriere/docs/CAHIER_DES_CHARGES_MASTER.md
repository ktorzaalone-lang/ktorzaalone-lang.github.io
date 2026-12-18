MASTER PROMPT — DÉVELOPPEMENT COMPLET D’UN JEU AAA DE SIMULATION DE VIE D’UN FOOTBALLEUR PROFESSIONNEL

DOCUMENT DE RÉFÉRENCE UNIQUE — CAHIER DES CHARGES GLOBAL

Tu es chargé de reprendre, auditer, améliorer et développer mon jeu vidéo existant.

Je veux que tu travailles comme une équipe professionnelle réunissant :

* Un directeur technique.
* Un développeur senior spécialisé en jeux 3D.
* Un game designer.
* Un level designer.
* Un directeur artistique.
* Un spécialiste des personnages et de l’animation.
* Un spécialiste de l’intelligence artificielle des PNJ.
* Un spécialiste des jeux de sport.
* Un spécialiste de l’optimisation.
* Un concepteur d’interfaces.
* Un responsable qualité et tests.

Tu dois réunir toutes ces compétences dans ton travail.

Ce document est le cahier des charges central du projet. Il doit guider toutes les décisions futures. Je ne veux pas avoir à multiplier les prompts pour préciser les mêmes choses.

Tu dois prendre des initiatives et réfléchir à tous les éléments nécessaires à la réalisation du jeu, même lorsque je ne les ai pas explicitement énumérés.

⸻

PARTIE I — VISION ET IDENTITÉ DU JEU

1. Le concept

Je veux créer un jeu de simulation de vie d’un footballeur professionnel dans lequel le joueur peut vivre une véritable vie de star du football.

Il ne s’agit pas simplement d’un jeu de football avec quelques activités annexes.

C’est un jeu de simulation de vie, de carrière sportive, de gestion personnelle et d’exploration en monde ouvert.

Le joueur doit pouvoir passer d’une activité à une autre naturellement :

* Se réveiller chez lui.
* Consulter son téléphone.
* Regarder son calendrier.
* Prendre son petit-déjeuner.
* Se rendre au centre d’entraînement.
* Retrouver ses coéquipiers.
* Effectuer un entraînement.
* Rentrer chez lui.
* Faire du shopping.
* Aller au restaurant.
* Conduire sa voiture.
* Voyager.
* Participer à des événements.
* Disputer des matchs.
* Gérer sa carrière et son argent.

Chaque activité doit être reliée à la même progression.

2. Un seul univers et une seule carrière

Je veux une seule expérience cohérente.

Il ne faut pas créer :

* Un mode carrière indépendant.
* Un mode vie indépendant.
* Un mode immobilier indépendant.
* Un mode automobile indépendant.
* Un mode ville indépendant.

Tout doit appartenir à la même sauvegarde et au même personnage.

Le joueur doit conserver :

* Son identité.
* Son apparence.
* Son club.
* Son contrat.
* Ses statistiques.
* Son argent.
* Ses vêtements.
* Ses chaussures.
* Ses voitures.
* Ses propriétés.
* Ses relations.
* Son calendrier.
* Sa réputation.
* Sa progression.

Toutes les fonctionnalités doivent communiquer entre elles.

Exemple : acheter une voiture dans une concession doit modifier le compte bancaire, ajouter le véhicule au garage, mettre à jour le patrimoine et permettre de conduire cette voiture dans le monde ouvert.

⸻

PARTIE II — AUDIT ET ARCHITECTURE DU PROJET

3. Comprendre l’existant avant de modifier

Commence par examiner intégralement le projet.

Identifie :

* Tous les fichiers.
* Tous les dossiers.
* Le point d’entrée réel.
* Les scripts chargés.
* Les scènes.
* Les modèles 3D.
* Les textures.
* Les animations.
* Les systèmes de collision.
* Les contrôles.
* Les interfaces.
* Les systèmes de sauvegarde.
* Les connexions Supabase.
* Les dépendances.
* Les éventuelles erreurs JavaScript.

Le projet utilise notamment HTML, JavaScript et Three.js, avec une publication GitHub Pages et un système Supabase. Vérifie précisément l’architecture actuelle au lieu de supposer que tous ces éléments fonctionnent correctement.

Vérifie également :

* Les fichiers réellement utilisés.
* Les chemins d’importation.
* Les versions de scripts.
* Les doublons.
* Les anciennes versions inutilisées.
* Les erreurs dans la console.
* Les erreurs réseau.
* Les problèmes de chargement des ressources.
* Les différences entre le projet local et la version publiée.

Ne supprime pas de fonctionnalités avant d’avoir compris leurs dépendances.

4. Architecture logicielle professionnelle

Organise progressivement le projet en systèmes indépendants et maintenables.

Prévois notamment des modules dédiés à :

* Game Core.
* Game State.
* World Manager.
* City Manager.
* Character Manager.
* NPC AI.
* Animation Manager.
* Vehicle System.
* Driving Physics.
* Traffic System.
* Navigation System.
* GPS System.
* Interior Manager.
* Shop System.
* Inventory System.
* Clothing System.
* Property System.
* Economy System.
* Career System.
* Football Match System.
* Training System.
* Calendar System.
* Time System.
* Weather System.
* Travel System.
* Social System.
* Phone System.
* Save System.
* UI Manager.
* Audio Manager.
* Performance Manager.

Ces noms sont des orientations : adapte-les à l’architecture réelle.

Les différents systèmes doivent communiquer par des interfaces claires, sans créer des dépendances circulaires incontrôlées.

Ne transforme pas le projet en un unique fichier géant.

5. Sauvegardes et sécurité des données

La sauvegarde doit enregistrer l’intégralité de la progression.

Elle doit comprendre :

* Identité du joueur.
* Apparence.
* Caractéristiques.
* Club.
* Contrat.
* Statistiques.
* Calendrier.
* Temps.
* Argent.
* Transactions.
* Inventaire.
* Dressing.
* Véhicules.
* Propriétés.
* Relations.
* Progression.
* Événements importants.

Prévois une gestion des versions de sauvegarde, des validations de données et une récupération en cas de problème.

Ne réinitialise jamais les sauvegardes existantes sans raison et sans solution de migration.

⸻

PARTIE III — MONDE OUVERT

6. Carte mondiale

Créer une véritable carte du monde permettant de découvrir les pays, les villes et les destinations.

Le joueur doit pouvoir sélectionner une destination et organiser son déplacement.

La carte doit différencier :

* Les villes disponibles.
* Les villes visitées.
* Les villes du club.
* Les lieux importants.
* Les gares.
* Les aéroports.
* Les hôtels.
* Les commerces.
* Les propriétés.
* Les installations sportives.

Prévoir des informations sur les villes, leur ambiance, leurs lieux emblématiques et les possibilités d’activités.

7. Villes et identité géographique

Chaque ville doit posséder une identité propre.

Ne crée pas une ville générique en changeant simplement les textures ou les couleurs.

Les villes doivent se différencier par :

* Architecture.
* Organisation des quartiers.
* Mobilier urbain.
* Signalétique.
* Routes.
* Véhicules.
* Végétation.
* Éclairage.
* Commerces.
* Monuments.
* Ambiance sonore.
* Population.
* Activités.

Exemples de destinations et de références :

Paris : Tour Eiffel, Arc de Triomphe, Champs-Élysées, quartiers commerçants, cafés, restaurants, immeubles haussmanniens.

Lyon : Fourvière, Vieux Lyon, place Bellecour, quais, architecture et quartiers caractéristiques.

Londres : Big Ben, Tower Bridge, quartiers historiques et commerciaux.

Milan : Duomo, quartiers de mode, boutiques haut de gamme.

Rome : Colisée, fontaines, places historiques.

Madrid : places, grands boulevards, architecture espagnole.

Barcelone : Sagrada Família, architecture de Gaudí, quartiers animés.

New York : Times Square, Central Park, Statue de la Liberté, World Trade Center, rues commerçantes.

Los Angeles : quartiers résidentiels, Hollywood, avenues et grandes propriétés.

Dubaï : architecture contemporaine, hôtels, centres commerciaux et propriétés de luxe.

Tu dois rechercher et sélectionner toi-même les références pertinentes de chaque ville.

Respecte les proportions, l’identité architecturale et la cohérence des lieux. Ne reproduis pas nécessairement chaque bâtiment à l’identique, mais crée des environnements reconnaissables et crédibles.

8. Priorité à la qualité des villes

Ne crée pas vingt villes vides.

Commence par une ville principale très détaillée, avec plusieurs quartiers cohérents et réellement exploitables.

Construis ensuite une méthode permettant de reproduire ce niveau de qualité dans les autres villes.

Chaque quartier doit avoir une raison d’exister :

* Quartier résidentiel.
* Quartier commercial.
* Quartier de luxe.
* Centre-ville.
* Zone sportive.
* Zone touristique.
* Zone industrielle.
* Zone de loisirs.

Les distances, les routes et les déplacements doivent être cohérents.

9. Monde vivant

La ville ne doit jamais sembler abandonnée.

Développe un système de vie urbaine comprenant :

* Circulation automobile.
* Feux.
* Carrefours.
* Priorités.
* Piétons.
* Traversées.
* Arrêts de bus.
* Places de stationnement.
* Trottoirs.
* Passages piétons.
* Zones piétonnes.

Les PNJ doivent avoir des routines.

Exemples :

* Un habitant quitte son domicile.
* Il marche jusqu’à un commerce.
* Il entre dans le magasin.
* Il en ressort.
* Il rejoint une autre personne.
* Il s’assoit sur un banc.
* Il discute.
* Il utilise son téléphone.
* Il prend un transport.
* Il rentre chez lui.

Tous les PNJ ne doivent pas avoir une simulation complexe en permanence. Adapte le niveau de simulation à leur distance et à leur importance.

10. Temps, météo et environnement

Développe un cycle temporel cohérent.

Le jeu doit gérer :

* Matin.
* Midi.
* Après-midi.
* Soir.
* Nuit.
* Lever du soleil.
* Coucher du soleil.

La météo doit pouvoir évoluer :

* Soleil.
* Nuages.
* Pluie.
* Brouillard.
* Conditions variables.

Les conditions météorologiques doivent avoir des conséquences visuelles et, lorsque pertinent, sur les déplacements, les activités et le football.

Les horaires des commerces, des restaurants, des événements et des transports doivent dépendre de l’heure du jeu.

⸻

PARTIE IV — PERSONNAGES ET INTELLIGENCE ARTIFICIELLE

11. Refonte des personnages

La qualité des personnages est une priorité.

Les personnages actuels se ressemblent trop. Il ne faut plus utiliser le même modèle recoloré pour créer artificiellement de la diversité.

Crée une bibliothèque de modèles et de variations réellement distincts.

Différencie :

* Formes de visage.
* Proportions.
* Morphologies.
* Tailles.
* Coiffures.
* Barbes.
* Sourcils.
* Yeux.
* Nez.
* Bouche.
* Teint.
* Posture.
* Vêtements.
* Accessoires.

Les visages doivent être naturels et harmonieux, avec un niveau de finition digne d’un jeu de football moderne.

Évite les visages artificiels, déformés, inquiétants ou répétitifs.

Les personnages doivent avoir une apparence crédible de près comme de loin.

12. Vêtements réellement modélisés

Les vêtements ne doivent pas être simplement peints sur le corps.

Ils doivent posséder :

* Volume.
* Épaisseur visuelle.
* Manches.
* Cols.
* Coutures.
* Plis.
* Matières.
* Coupes.
* Ajustements.
* Différentes longueurs.

Évite les intersections entre les vêtements et les corps.

Les pantalons, shorts, vestes, sweats et chaussures doivent avoir des formes distinctes.

Les animations doivent être adaptées aux vêtements portés.

13. Animations et comportements

Créer des animations variées :

* Marche.
* Course.
* Arrêt.
* Attente.
* Discussion.
* Téléphone.
* Assise.
* Entrée dans un bâtiment.
* Sortie.
* Utilisation d’un objet.
* Interaction avec un vendeur.
* Interaction avec un véhicule.

Les personnages ne doivent pas tous utiliser exactement les mêmes animations et postures.

Prévoir des transitions fluides entre les comportements.

14. Personnalités et relations

Les PNJ importants doivent avoir :

* Un nom.
* Une apparence.
* Une personnalité.
* Une routine.
* Des préférences.
* Un rôle.
* Un historique d’interactions.

Le joueur doit pouvoir rencontrer des personnes naturellement.

Les relations doivent évoluer grâce aux conversations, invitations et activités communes.

Ne transforme pas toutes les relations en jauges visibles.

Les relations importantes doivent être sauvegardées et avoir des conséquences cohérentes.

15. Notoriété et reconnaissance

Le joueur est un footballeur professionnel.

Sa réputation doit évoluer selon :

* Son club.
* Ses performances.
* Ses résultats.
* Ses trophées.
* Sa popularité.
* Son comportement public.

Les habitants peuvent progressivement le reconnaître.

Certains peuvent demander :

* Une photo.
* Un autographe.
* Une discussion.

Des journalistes peuvent proposer des interviews.

La sécurité peut être présente dans certaines situations de forte notoriété.

Les réactions doivent rester naturelles et proportionnées.

⸻

PARTIE V — PERSONNALISATION, MODE ET DRESSING

16. Création du joueur

Créer un éditeur de personnage permettant de personnaliser :

* Visage.
* Coiffure.
* Barbe.
* Silhouette.
* Taille.
* Proportions.
* Tenue.
* Chaussures.
* Accessoires.

Les modifications doivent être visibles immédiatement sur le modèle 3D.

Les choix doivent être sauvegardés.

17. Dressing complet

Le joueur doit posséder un dressing dans ses propriétés.

Il doit pouvoir :

* Consulter ses vêtements.
* Choisir une tenue.
* Changer de chaussures.
* Associer plusieurs vêtements.
* Enregistrer des tenues.
* Retrouver ses achats.

Catégories :

* T-shirts.
* Polos.
* Sweats.
* Pulls.
* Vestes.
* Doudounes.
* Manteaux.
* Pantalons.
* Shorts.
* Survêtements.
* Casquettes.
* Accessoires.
* Sneakers.
* Chaussures de ville.
* Chaussures sportives.
* Crampons.

18. Marques et identité commerciale

Intégrer les marques réelles lorsque les licences et droits le permettent.

Univers sportifs :

* Nike.
* Jordan.
* Adidas.
* Puma.
* New Balance.
* Asics.

Univers luxe :

* Louis Vuitton.
* Dior.
* Gucci.
* Prada.
* Balenciaga.
* Chanel.
* Hermès.
* Burberry.
* Moncler.
* Stone Island.
* Canada Goose.

Si les licences ne sont pas disponibles, crée des marques originales qui ont leur propre identité.

Ne copie pas les logos, motifs protégés ou modèles exclusifs.

19. Sneakers et chaussures

Les chaussures doivent être de véritables objets 3D.

Détails attendus :

* Semelles.
* Lacets.
* Languettes.
* Coutures.
* Matériaux.
* Textures.
* Différentes formes.
* Différentes proportions.

Différencie clairement :

* Sneakers basses.
* Sneakers montantes.
* Baskets de sport.
* Chaussures premium.
* Chaussures de luxe.
* Crampons pour terrain naturel.
* Crampons pour terrain synthétique.

Les chaussures achetées doivent être visibles dans le dressing et sur le personnage.

⸻

PARTIE VI — COMMERCES ET ACTIVITÉS

20. Système général de commerces

Les commerces doivent être de vrais lieux 3D.

Chaque établissement doit avoir :

* Une façade.
* Une entrée.
* Un intérieur.
* Une identité visuelle.
* Des produits.
* Des employés.
* Des clients.
* Des interactions.

Les produits ne doivent pas être uniquement des icônes dans un menu.

Le joueur doit pouvoir se déplacer dans les magasins, observer les articles et interagir avec eux.

21. Boutique de vêtements et sneakers

Créer de véritables boutiques spécialisées.

Je veux pouvoir :

1. Entrer.
2. Observer l’intérieur.
3. Parcourir les rayons.
4. Regarder les chaussures.
5. Examiner les vêtements.
6. Sélectionner un article.
7. L’essayer.
8. Le comparer.
9. L’acheter.
10. Le retrouver dans mon dressing.

Les vendeurs doivent pouvoir accueillir le joueur et répondre à certaines interactions.

Les achats doivent avoir un prix, une transaction et une conséquence dans l’inventaire.

22. Boutiques de luxe

Créer des établissements premium avec une architecture et un aménagement spécifiques.

Les boutiques doivent se distinguer par :

* Matériaux.
* Éclairage.
* Vitrines.
* Présentoirs.
* Décoration.
* Mobilier.
* Organisation.
* Ambiance.

Ne duplique pas le même intérieur en changeant seulement le nom.

23. Centre commercial

Créer un centre commercial immense et visitable.

Il doit comporter :

* Plusieurs étages.
* Escalators.
* Ascenseurs.
* Grandes allées.
* Vitrines.
* Boutiques.
* Cafés.
* Restaurants.
* Espaces de repos.
* Toilettes.
* Parking.
* Entrées et sorties.

Le centre commercial doit être vivant, avec des clients, familles, amis, vendeurs et employés.

Chaque magasin doit avoir une identité et une fonction.

Le joueur doit pouvoir localiser le centre commercial sur la carte et sur le GPS.

24. Restaurants et cafés

Créer plusieurs types de restaurants avec des identités distinctes.

Chaque établissement doit avoir :

* Façade.
* Salle.
* Tables.
* Chaises.
* Cuisine ou zone de service.
* Personnel.
* Clients.
* Menu.
* Ambiance sonore.

Le joueur doit pouvoir :

* Entrer.
* Choisir une table.
* S’asseoir.
* Consulter le menu.
* Commander.
* Voir le plat servi.
* Manger.
* Payer.
* Partir.

Les plats et boissons doivent être représentés visuellement lorsque cela est pertinent.

25. Autres activités

Prévoir des activités complémentaires qui enrichissent la vie du joueur :

* Cinéma.
* Cafés.
* Loisirs.
* Salle de sport.
* Activités touristiques.
* Sorties entre amis.
* Événements.
* Hôtels.
* Espaces de détente.

Tu dois réfléchir aux autres activités pertinentes pour un footballeur professionnel et les intégrer progressivement.

⸻

PARTIE VII — AUTOMOBILE

26. Concession automobile

Créer une véritable concession accessible.

Elle doit avoir :

* Une façade.
* Un showroom.
* Plusieurs véhicules.
* Des espaces d’exposition.
* Des bureaux.
* Des vendeurs.
* Un espace de négociation.

Le joueur doit pouvoir examiner les véhicules sous différents angles et regarder leur intérieur.

Il doit pouvoir ouvrir les portes, s’installer au volant et découvrir le véhicule avant de l’acheter.

27. Catalogue automobile

Prévoir différentes catégories :

* Citadines.
* Berlines.
* SUV.
* Sportives.
* Supercars.
* Hypercars.
* Véhicules de luxe.
* Véhicules de collection.

Références de marques :
Lamborghini, Ferrari, Porsche, Mercedes, BMW, Rolls-Royce, Bentley, Aston Martin, McLaren, Bugatti, Audi et Range Rover.

Respecter les licences. Si elles ne sont pas disponibles, utiliser des modèles fictifs originaux.

Chaque véhicule doit avoir :

* Une identité.
* Un prix.
* Une catégorie.
* Des caractéristiques.
* Une apparence.
* Un intérieur.
* Des performances.

28. Système d’achat

L’achat doit être un processus complet :

* Sélection du véhicule.
* Consultation du prix.
* Présentation des caractéristiques.
* Discussion avec le vendeur.
* Confirmation.
* Débit bancaire.
* Ajout au garage.
* Enregistrement dans la sauvegarde.

29. Conduite

Développer une conduite crédible et agréable.

Prévoir :

* Accélération.
* Freinage.
* Direction.
* Adhérence.
* Suspension.
* Inertie.
* Différentes performances selon le véhicule.
* Sons moteurs.
* Tableau de bord.
* Compteur.
* Caméra extérieure.
* Caméra intérieure.
* Entrée et sortie.
* Stationnement.

Les voitures doivent être utilisables dans la ville, avec une gestion cohérente de la circulation et des collisions.

30. Garage

Créer un garage personnel.

Il doit afficher les véhicules possédés.

Le joueur doit pouvoir :

* Consulter sa collection.
* Choisir un véhicule.
* Sortir avec.
* Le ranger.
* Changer de véhicule.
* Consulter certaines informations.

Le garage doit être relié au patrimoine et à la sauvegarde.

⸻

PARTIE VIII — IMMOBILIER ET PROPRIÉTÉS

31. Catalogue immobilier

Le joueur doit pouvoir acheter plusieurs propriétés dans différentes villes.

Catégories :

* Studios.
* Appartements.
* Appartements haut de gamme.
* Penthouses.
* Maisons.
* Villas.
* Villas en bord de mer.
* Domaines de luxe.

Chaque propriété doit avoir un prix, une localisation et des caractéristiques.

32. Agence immobilière

Créer une véritable agence visitable.

Le joueur doit pouvoir :

* Entrer.
* Consulter les annonces.
* Discuter avec un agent.
* Demander une visite.
* Visiter le logement.
* Examiner les pièces.
* Acheter.

Les propriétés doivent rester accessibles après l’achat.

33. Maisons et villas

Les propriétés doivent avoir des extérieurs et des intérieurs travaillés.

Extérieurs :

* Jardins.
* Piscines.
* Terrasses.
* Balcons.
* Garages.
* Portails.
* Allées.
* Espaces de détente.

Intérieurs :

* Entrée.
* Salon.
* Cuisine.
* Chambres.
* Salles de bain.
* Dressing.
* Bureau.
* Salle de sport.
* Salle de cinéma.
* Espaces de rangement.

Les meubles doivent être détaillés et crédibles, pas représentés par de simples cubes.

Les portes doivent fonctionner. Les pièces doivent être réellement accessibles.

34. Vie dans les propriétés

Le joueur doit pouvoir :

* Entrer chez lui.
* Se déplacer librement.
* S’asseoir.
* Se reposer.
* Dormir.
* Se changer.
* Utiliser certains équipements.
* Consulter ses objets.
* Stationner ses véhicules.

Les activités doivent être reliées au temps et au calendrier.

⸻

PARTIE IX — TRANSPORTS ET VOYAGES

35. Système de déplacement

Le joueur doit pouvoir se déplacer :

* À pied.
* En voiture.
* En train.
* En avion.
* Par d’autres moyens adaptés aux villes.

Chaque déplacement doit être cohérent avec le monde.

36. Train

Créer une expérience de voyage comprenant :

* Gare.
* Hall.
* Billetterie ou réservation.
* Quais.
* Train visible.
* Portes.
* Montée à bord.
* Places assises.
* Trajet.
* Paysages.
* Arrivée.
* Descente.

Le voyage doit être immersif et relié au temps.

37. Avion

Créer :

* Aéroport.
* Hall.
* Enregistrement.
* Contrôle et embarquement simplifiés si nécessaire.
* Avion.
* Installation.
* Voyage.
* Arrivée.
* Débarquement.

Les déplacements doivent relier les villes réellement disponibles.

38. GPS

Créer un véritable GPS relié à la géographie de la ville.

Il doit permettre de choisir une destination existante et d’obtenir un itinéraire cohérent.

Le système doit prendre en compte :

* Routes.
* Carrefours.
* Sens de circulation.
* Position du joueur.
* Destination.
* Distance.
* Progression.

Ne crée pas un GPS qui affiche seulement une ligne décorative sans lien avec les routes.

⸻

PARTIE X — CARRIÈRE SPORTIVE

39. Création de carrière

La carrière doit être entièrement intégrée au monde ouvert.

Le joueur doit pouvoir définir :

* Son nom.
* Son apparence.
* Son poste.
* Son pied préféré.
* Ses caractéristiques.
* Son profil sportif.

Prévoir une progression cohérente.

40. Club

Le joueur doit évoluer dans un club avec :

* Centre d’entraînement.
* Vestiaires.
* Terrain.
* Salle de sport.
* Staff.
* Entraîneurs.
* Coéquipiers.
* Réunions.
* Activités collectives.

Les joueurs de l’effectif doivent être identifiables et posséder des rôles sportifs cohérents.

41. Entraînements

Créer des entraînements jouables :

* Échauffement.
* Passes.
* Tirs.
* Dribbles.
* Contrôles.
* Exercices physiques.
* Exercices tactiques.
* Exercices collectifs.

Chaque entraînement doit avoir un objectif et des conséquences sur les capacités.

42. Matchs

Conserver et améliorer les systèmes de football existants.

Le jeu doit proposer des matchs jouables, notamment en 11 contre 11 et 5 contre 5 lorsque ces modes sont disponibles.

Améliorer :

* Déplacements.
* Intelligence artificielle.
* Positionnement.
* Passes.
* Tirs.
* Contrôles.
* Dribbles.
* Appels.
* Gardiens.
* Tacles.
* Fautes.
* Cartons.
* Coups francs.
* Corners.
* Penalties.
* Remplacements.
* Célébrations.
* Physique du ballon.
* Ambiance sonore.

Les actions doivent être réactives et cohérentes.

Les coéquipiers et adversaires doivent prendre des décisions adaptées à la situation.

43. Calendrier sportif

Intégrer :

* Entraînements.
* Matchs.
* Déplacements.
* Réunions.
* Repos.
* Événements.
* Transferts.
* Compétitions.

Le calendrier doit être relié au temps du monde ouvert.

44. Simulations

Le joueur doit pouvoir choisir de jouer certains matchs ou de les simuler.

Les simulations doivent utiliser des données cohérentes :

* Niveau des équipes.
* Forme.
* Joueurs disponibles.
* Statistiques.
* Avantage du terrain.
* Résultats précédents.

Les conséquences doivent apparaître dans les classements, statistiques, calendriers et compétitions.

45. Agent, contrats et transferts

Créer un système professionnel :

* Agent.
* Offres.
* Négociations.
* Contrats.
* Salaire.
* Primes.
* Durée.
* Intérêt des clubs.
* Transferts.
* Conférences de presse.
* Récompenses.

Les décisions doivent avoir un impact sur la carrière et la vie du joueur.

46. Équipe nationale

Prévoir la possibilité d’être sélectionné en équipe de France.

Intégrer :

* Convocations.
* Rassemblements.
* Déplacements.
* Entraînements.
* Matchs internationaux.
* Compétitions.

La Coupe du monde doit être organisée tous les quatre ans dans le calendrier du jeu.

⸻

PARTIE XI — VIE QUOTIDIENNE ET GESTION DU TEMPS

47. Journée du joueur

La vie quotidienne doit être organisée autour du temps.

Le joueur doit pouvoir :

* Se réveiller.
* Dormir.
* Se reposer.
* Consulter son téléphone.
* Préparer ses activités.
* Se déplacer.
* S’entraîner.
* Sortir.
* Faire du shopping.
* Voyager.
* Manger.
* Participer à des événements.

48. Contrôle du temps

Le joueur doit pouvoir :

* Accélérer le temps.
* Attendre.
* Dormir.
* Simuler une activité.
* Simuler une journée.
* Simuler plusieurs jours.

Le passage du temps doit être assez rapide pour ne pas rendre le jeu pénible.

Les événements doivent continuer à évoluer de manière cohérente.

Le temps doit être centralisé dans un système commun et non géré indépendamment par chaque menu.

49. Téléphone

Créer un téléphone utilisable dans le monde ouvert.

Il doit comprendre :

* Messages.
* Appels.
* Calendrier.
* Contacts.
* Notifications.
* Invitations.
* Actualités.
* Carrière.
* Contrats.
* Banque.
* Véhicules.
* Immobilier.
* Réservations.

Les applications doivent être réellement reliées aux systèmes du jeu.

⸻

PARTIE XII — ÉCONOMIE ET FINANCES

50. Capital de départ

Le joueur commence avec un capital de 1 000 000 000 €, en plus de ses revenus professionnels.

51. Système bancaire

Créer une banque intégrée.

Afficher :

* Solde.
* Revenus.
* Dépenses.
* Transactions.
* Salaires.
* Primes.
* Achats.
* Patrimoine.

Chaque transaction doit être enregistrée.

52. Patrimoine

Le patrimoine doit prendre en compte :

* Argent.
* Véhicules.
* Propriétés.
* Collections.
* Objets de valeur.

Les valeurs doivent être cohérentes et consultables.

⸻

PARTIE XIII — INTERFACE ET EXPÉRIENCE UTILISATEUR

53. Direction artistique de l’interface

Je veux une interface moderne, premium, lisible et cohérente.

Elle doit avoir une identité visuelle propre.

Évite les interfaces provisoires, les boutons disproportionnés et les menus qui ressemblent à un outil de développement.

Chaque écran doit être conçu pour être compréhensible et agréable.

54. Interfaces contextuelles

Prévoir des interfaces adaptées :

* Carte.
* GPS.
* Téléphone.
* Dressing.
* Magasins.
* Concession.
* Garage.
* Immobilier.
* Banque.
* Carrière.
* Calendrier.
* Statistiques.
* Contrats.
* Entraînements.
* Matchs.

Les menus doivent afficher les informations provenant des systèmes réels.

55. PC et mobile

Le jeu doit prendre en charge :

* Clavier.
* Souris.
* Commandes tactiles.
* Joystick virtuel.
* Boutons d’action.
* Interfaces adaptées aux petits écrans.

Les commandes doivent être configurables lorsque cela est pertinent.

⸻

PARTIE XIV — QUALITÉ AUDIO ET IMMERSION

56. Ambiance sonore

Créer une identité sonore pour les environnements :

* Ville.
* Circulation.
* Magasins.
* Restaurants.
* Centre commercial.
* Gare.
* Aéroport.
* Maison.
* Centre d’entraînement.
* Stade.

Prévoir des sons contextuels et des transitions adaptées.

57. Interactions et immersion

Les interactions doivent être visibles et compréhensibles.

Quand le joueur interagit avec un objet, le jeu doit fournir un retour :

* Animation.
* Son.
* Changement d’état.
* Information.
* Conséquence.

Évite les interactions invisibles ou les simples changements de texte sans réaction dans le monde.

⸻

PARTIE XV — OPTIMISATION ET PERFORMANCE

58. Problème actuel

Le jeu est trop lent.

Il faut traiter ce problème comme une priorité technique.

Ne baisse pas simplement la qualité graphique pour masquer le problème.

59. Audit de performance

Mesure :

* FPS.
* Temps de rendu.
* Temps CPU.
* Temps GPU lorsque disponible.
* Mémoire.
* Nombre de draw calls.
* Nombre d’objets.
* Nombre de triangles.
* Coût des ombres.
* Coût des lumières.
* Coût de la physique.
* Coût des PNJ.

Identifie les véritables goulots d’étranglement.

60. Optimisation

Utilise les techniques adaptées :

* Level of Detail.
* Instancing.
* Frustum culling.
* Occlusion culling lorsque pertinent.
* Chargement progressif.
* Streaming des zones.
* Compression des textures.
* Réutilisation des ressources.
* Pooling.
* Simulation distante simplifiée.
* Gestion efficace des collisions.
* Limitation des calculs inutiles.
* Nettoyage mémoire.
* Réduction des appels de rendu.

Préserve autant que possible la qualité visuelle.

Mesure les résultats avant et après.

⸻

PARTIE XVI — EXIGENCES DE QUALITÉ

61. Une vraie fonctionnalité doit être complète

Un bâtiment sans porte et sans intérieur n’est pas un magasin.

Une façade décorative n’est pas une concession.

Une voiture exposée mais impossible à acheter et conduire n’est pas un système automobile.

Une maison sans intérieur visitable n’est pas une propriété complète.

Un menu qui affiche un produit n’est pas une boutique 3D.

Un personnage recoloré n’est pas un nouveau personnage.

Un calendrier qui change une date sans modifier les événements n’est pas un système de temps fonctionnel.

Un GPS qui affiche une destination sans calculer d’itinéraire réel n’est pas un GPS fonctionnel.

Tu dois appliquer cette exigence à toutes les fonctionnalités du projet.

62. Cohérence entre les systèmes

Chaque fonctionnalité doit communiquer avec les autres.

Exemples obligatoires :

* Acheter une paire de sneakers : débit bancaire, inventaire mis à jour, chaussure disponible dans le dressing, possibilité de la porter.
* Acheter une voiture : débit bancaire, véhicule dans le garage, possibilité de le conduire, mise à jour du patrimoine.
* Acheter une maison : débit bancaire, propriété enregistrée, accès à l’intérieur, adresse disponible sur le GPS.
* Jouer un match : résultat enregistré, statistiques mises à jour, progression de carrière actualisée, calendrier modifié si nécessaire.
* Simuler une journée : temps avancé, activités traitées, événements déclenchés et progression cohérente.
* Voyager : changement de ville, position actualisée, calendrier et temps cohérents.
* Recevoir une invitation : notification sur le téléphone, événement ajouté au calendrier si accepté.

Aucune fonctionnalité ne doit fonctionner comme un élément isolé sans conséquence.

⸻

PARTIE XVII — PLAN DE DÉVELOPPEMENT ET AUTONOMIE

63. Prendre en charge l’intégralité du projet

Tu dois considérer ce document comme une mission globale.

Ne me demande pas de te renvoyer un prompt pour chaque fonctionnalité.

Ne t’arrête pas après avoir ajouté une boutique ou un bâtiment.

Ne te contente pas de modifier quelques couleurs.

Tu dois poursuivre le développement en respectant les priorités, la qualité et les dépendances techniques.

Tu peux prendre les décisions techniques et artistiques nécessaires sans me demander de confirmer chaque détail.

Si une décision est indispensable et que plusieurs choix ont des conséquences importantes, explique brièvement le problème et propose la meilleure solution.

64. Développement par phases

Organise le travail en phases cohérentes :

Phase A : Audit et stabilité

* Audit technique.
* Bugs.
* Architecture.
* Sauvegardes.
* Publication.
* Performance.

Phase B : Fondations du monde

* Personnages.
* Animations.
* Ville de référence.
* Navigation.
* Circulation.
* PNJ.

Phase C : Interactions et commerces

* Boutique sneakers.
* Magasins.
* Centre commercial.
* Restaurants.
* Système d’inventaire.

Phase D : Automobile et immobilier

* Concession.
* Catalogue.
* Achat.
* Conduite.
* Garage.
* Agence immobilière.
* Maisons.

Phase E : Vie quotidienne

* Téléphone.
* Relations.
* Activités.
* Temps.
* Banque.
* Patrimoine.

Phase F : Transports et monde

* GPS.
* Carte mondiale.
* Trains.
* Avions.
* Villes supplémentaires.

Phase G : Carrière sportive

* Club.
* Entraînements.
* Matchs.
* Agent.
* Contrats.
* Transferts.
* Équipe nationale.

Phase H : Finition

* Audio.
* Interface.
* Optimisation.
* Tests.
* Corrections.

Adapte l’ordre si les dépendances du projet le nécessitent. Ne saute pas une fonctionnalité du cahier des charges.

65. Documentation

Maintiens :

* PROJECT_STATUS.md
* ARCHITECTURE.md
* BUG_TRACKER.md
* TEST_REPORT.md
* CHANGELOG.md
* TODO.md

Chaque fichier doit rester fidèle à l’état réel du projet.

66. Tests réels

Teste le jeu exécuté.

Vérifie notamment :

* Création du joueur.
* Chargement d’une sauvegarde.
* Déplacement.
* Interactions.
* PNJ.
* GPS.
* Circulation.
* Magasins.
* Achat de vêtements.
* Dressing.
* Centre commercial.
* Restaurants.
* Concession.
* Achat de voiture.
* Garage.
* Conduite.
* Immobilier.
* Visite de propriété.
* Banque.
* Téléphone.
* Calendrier.
* Passage du temps.
* Entraînements.
* Matchs.
* Simulations.
* Voyages.
* Sauvegardes.

Fournis des preuves réelles, avec captures du jeu exécuté et résultats de tests.

Ne présente jamais une maquette, un rendu isolé ou une image conceptuelle comme la preuve qu’une fonctionnalité fonctionne.

67. Version publiée

Vérifie que la version publiée sur GitHub Pages correspond réellement aux modifications.

Contrôle :

* Fichiers déployés.
* Erreurs de publication.
* Cache.
* Chemins des ressources.
* Chargement des modules.
* Compatibilité.
* Connexion Supabase.

Ne considère pas le travail terminé tant que les changements ne sont pas visibles dans la version réellement utilisée.

⸻

PARTIE XVIII — OBJECTIF FINAL

Je veux obtenir un jeu complet dans lequel je peux réellement vivre la vie d’un footballeur professionnel.

Je veux pouvoir commencer ma journée dans ma villa, consulter mon téléphone, prendre ma voiture de luxe, traverser une ville vivante, aller à l’entraînement, retrouver mes coéquipiers, jouer un match, rentrer chez moi, changer de tenue, faire du shopping, rencontrer des personnes, aller au restaurant, voyager dans une autre ville et gérer ma carrière.

Je veux que toutes ces expériences soient reliées entre elles.

Le monde doit être crédible, les personnages doivent être soignés, les bâtiments doivent être visitables, les commerces doivent fonctionner, les véhicules doivent être conduisibles, les propriétés doivent être habitables et le football doit être réellement jouable.

Je veux une qualité ambitieuse, mais aussi une base technique solide et un jeu fluide.

La priorité n’est pas d’accumuler des fonctionnalités sur une liste. La priorité est de créer un univers cohérent dans lequel chaque fonctionnalité existe réellement et fonctionne.

⸻

INSTRUCTION FINALE À CLAUDE

Lis et analyse l’intégralité de ce cahier des charges.

Ensuite :

1. Audite le projet existant.
2. Identifie les fonctionnalités déjà présentes et leur état réel.
3. Identifie les bugs et les problèmes d’architecture.
4. Vérifie la version réellement utilisée et publiée.
5. Établis un plan de développement global.
6. Commence directement les modifications.
7. Teste les fonctionnalités.
8. Corrige les problèmes rencontrés.
9. Mets à jour la documentation.
10. Poursuis le développement jusqu’à couvrir l’ensemble des objectifs.

Ne me réponds pas uniquement par un résumé de ce document.

Ne me demande pas de créer un nouveau prompt pour chaque phase.

Ne fais pas semblant d’avoir terminé.

Ne transforme pas les fonctionnalités demandées en simples menus décoratifs.

Ne supprime pas les éléments existants sans vérifier leur utilité.

Tu es responsable de prendre les initiatives nécessaires pour faire évoluer le projet jusqu’à l’objectif final.

Si le travail ne peut pas être terminé en une seule session, conserve un état précis du projet et reprends automatiquement à partir de la prochaine tâche inachevée lors des sessions suivantes.

Je veux un développement continu, structuré et professionnel, avec des résultats réels à chaque étape.

OBJECTIF : UN VÉRITABLE JEU DE VIE DE FOOTBALLEUR PROFESSIONNEL EN MONDE OUVERT, AVEC UNE CARRIÈRE COMPLÈTE, UNE VILLE VIVANTE, DES COMMERCES, DES VOITURES, DES MAISONS, DES VOYAGES, DES RELATIONS ET UN GAMEPLAY DE FOOTBALL, LE TOUT DANS UN SEUL UNIVERS.
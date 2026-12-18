CAHIER DES CHARGES INTÉGRAL — SIMULATEUR DE VIE D’UN FOOTBALLEUR

Spécifications détaillées du gameplay, des interactions, de l’intelligence artificielle, de la population, des activités et de la simulation du monde

Tu dois considérer ce document comme une véritable spécification de conception et de développement d’un jeu vidéo complet.

Je ne veux pas une simple amélioration graphique de mon projet. Je veux que tu développes une expérience de simulation de vie ambitieuse, cohérente, profonde et jouable.

Tu disposes d’une grande liberté pour concevoir les solutions techniques, les systèmes internes, les interactions, les animations, les interfaces et les fonctionnalités supplémentaires.

Tu dois réfléchir à l’ensemble du jeu, anticiper les besoins, prendre des décisions techniques et réaliser le travail sans attendre que je te fournisse un prompt pour chaque fonctionnalité.

Ce document décrit le comportement attendu du jeu. Il ne faut pas simplement reprendre les titres et créer des boutons correspondants : il faut réellement programmer les systèmes.

⸻

PARTIE I — PHILOSOPHIE DU GAMEPLAY

1. Le joueur doit être totalement libre

Le joueur incarne un footballeur qui possède une carrière professionnelle, mais également une véritable vie personnelle.

Le jeu ne doit pas être construit autour d’une succession obligatoire de missions.

Il faut créer une simulation dans laquelle le joueur décide librement de son programme.

À n’importe quel moment, il doit pouvoir décider de :

* Rester chez lui.
* Sortir seul.
* Retrouver ses amis.
* Contacter ses coéquipiers.
* Aller au restaurant.
* Faire du shopping.
* Conduire.
* Explorer un quartier.
* Visiter une autre ville.
* Aller au stade.
* S’entraîner.
* Jouer un match.
* Se reposer.
* Organiser une activité.
* Acheter une voiture.
* Visiter une maison.
* Participer à un événement.
* Passer une journée entière sans activité professionnelle.

Il ne faut pas que toutes les activités soient enfermées dans des menus.

Le joueur doit pouvoir se déplacer physiquement dans le monde, entrer dans les lieux, rencontrer des personnes et réaliser des activités.

Le téléphone sert à organiser sa vie, mais le monde physique reste le lieu où les activités se déroulent.

2. Une simulation persistante

Le monde doit posséder sa propre logique.

Les personnages ont des horaires, des habitudes, des relations et des activités indépendantes du joueur.

Par exemple, si le joueur décide de passer trois jours chez lui :

* Les autres personnages continuent leurs activités.
* Les amis peuvent sortir ensemble.
* Les coéquipiers continuent les entraînements.
* Les commerces restent ouverts selon leurs horaires.
* Les événements peuvent avoir lieu.
* Les autres équipes continuent leurs compétitions.
* Les actualités évoluent.

Il faut une simulation du monde qui avance avec le temps du jeu.

Ne pas calculer inutilement chaque personnage à chaque image. Utiliser des niveaux de simulation différents selon la proximité et l’importance des personnages.

3. Les systèmes doivent être connectés

C’est une règle fondamentale.

Les fonctionnalités ne doivent pas être développées comme des modules isolés qui ne communiquent pas.

Exemples :

* Un ami invité par message doit apparaître réellement au restaurant.
* Une voiture achetée doit apparaître dans le garage et pouvoir être conduite.
* Une maison achetée doit devenir accessible.
* Un vêtement acheté doit être disponible dans le dressing.
* Une sortie doit apparaître dans le calendrier.
* Une invitation acceptée doit modifier l’emploi du temps des participants.
* Une mauvaise performance sportive peut avoir des conséquences médiatiques.
* Une bonne relation avec un coéquipier peut conduire à des invitations.
* Un voyage doit modifier la position du joueur et ses possibilités d’activité.
* Une dépense doit apparaître dans la banque.
* Un événement vécu peut être mentionné dans une conversation ultérieure.

Chaque action doit avoir des conséquences cohérentes dans le reste du jeu.

⸻

PARTIE II — PERSONNAGES ET INTELLIGENCE ARTIFICIELLE

4. Construire une véritable population

La population est un élément central du jeu.

Je ne veux plus voir les mêmes modèles féminins et masculins reproduits partout.

Il faut créer une véritable bibliothèque de personnages.

4.1 Diversité des modèles

Créer un grand nombre de modèles différents avec :

* Différentes structures faciales.
* Différentes formes de nez.
* Différentes formes de bouche.
* Différentes formes de yeux.
* Différentes mâchoires.
* Différentes morphologies.
* Différentes tailles.
* Différentes coiffures.
* Différentes textures de cheveux.
* Différentes couleurs de cheveux.
* Différents vêtements.
* Différentes chaussures.
* Différents accessoires.

Les personnages féminins et masculins doivent posséder des bibliothèques de modèles et de vêtements suffisamment riches pour que les répétitions soient rares.

Les variations doivent être géométriques et visuelles, pas uniquement des changements de couleurs.

Créer également des variations d’âge adulte, de style vestimentaire, de posture et de démarche.

4.2 Génération de personnages

Mettre en place un générateur de population.

Chaque personnage généré doit recevoir une combinaison cohérente :

* Un modèle de corps.
* Un visage.
* Une coiffure.
* Une tenue.
* Des chaussures.
* Des accessoires.
* Une animation de déplacement.
* Une personnalité.
* Un comportement.

Prévoir des ensembles de styles adaptés aux quartiers :

* Quartier résidentiel.
* Centre-ville.
* Quartier commercial.
* Quartier luxueux.
* Quartier sportif.
* Quartier touristique.

Les habitants d’un quartier ne doivent pas tous avoir le même style.

4.3 Identité persistante

Un personnage important doit garder son identité.

Si le joueur rencontre quelqu’un dans la rue, l’ajoute à ses contacts puis le retrouve trois jours plus tard, il doit reconnaître cette personne.

Ne pas régénérer aléatoirement son apparence à chaque chargement.

Conserver les identifiants, les caractéristiques et les relations dans les données de sauvegarde.

4.4 Personnalités

Créer des profils de personnalité variés.

Exemples :

* Sociable.
* Réservé.
* Drôle.
* Sérieux.
* Ambitieux.
* Sportif.
* Passionné de mode.
* Passionné de football.
* Curieux.
* Organisé.
* Spontané.
* Calme.

La personnalité influence les messages, les invitations, les conversations et les comportements.

Deux personnages ne doivent pas répondre exactement de la même façon à une situation.

4.5 Comportements autonomes

Les personnages peuvent :

* Marcher seuls.
* Marcher en groupe.
* Discuter.
* S’arrêter.
* Consulter leur téléphone.
* Attendre quelqu’un.
* Entrer dans un commerce.
* Acheter quelque chose.
* S’asseoir.
* Manger.
* Boire un café.
* Se rendre à un rendez-vous.
* Se déplacer en voiture.
* Rentrer chez eux.

Créer un système de comportement fondé sur les besoins, les horaires, les destinations et les activités.

4.6 Système de mémoire

Les personnages importants doivent mémoriser les événements pertinents.

Exemples :

* Le joueur a accepté une invitation.
* Le joueur a annulé une sortie.
* Le joueur a passé une soirée avec un ami.
* Le joueur a aidé un coéquipier.
* Le joueur a participé à un événement.
* Le joueur a remporté un match important.

Cette mémoire doit influencer les conversations futures.

Ne pas donner une mémoire infinie à tous les habitants : créer un système proportionné à l’importance de chaque personnage.

⸻

PARTIE III — TÉLÉPHONE : LE CENTRE DE COMMANDEMENT DE LA VIE DU JOUEUR

5. Construire un véritable smartphone

Le téléphone doit être une interface complète, élégante, animée et fonctionnelle.

Il doit être accessible à tout moment, sauf dans quelques situations où cela serait incohérent.

Son interface doit rappeler un véritable smartphone moderne, sans copier une interface protégée.

L’écran d’accueil doit contenir les applications, l’heure, les notifications et les informations utiles.

6. Répertoire et contacts

Créer un répertoire dynamique.

Le joueur peut retrouver :

* Ses amis.
* Ses connaissances.
* Ses coéquipiers.
* Son agent.
* Son coach.
* Ses contacts professionnels.
* Les personnes rencontrées.

Pour chaque contact, afficher :

* Nom.
* Photo ou avatar.
* Statut.
* Dernière conversation.
* Relation.
* Disponibilité lorsqu’elle est connue.

Le joueur doit pouvoir contacter directement les personnages qu’il connaît.

Prévoir une recherche par nom.

7. Messagerie complète

La messagerie doit être l’un des systèmes les plus travaillés.

Le joueur peut :

* Envoyer un message.
* Recevoir un message.
* Répondre.
* Créer une conversation de groupe.
* Ajouter des participants.
* Consulter l’historique.
* Supprimer une conversation de son affichage.
* Recevoir des notifications.
* Consulter les messages non lus.

Les personnages peuvent également prendre l’initiative d’envoyer des messages.

7.1 Conversations contextuelles

Les messages doivent dépendre :

* De la personnalité du contact.
* De la relation avec le joueur.
* De l’heure.
* De la disponibilité.
* Des événements récents.
* Des activités en cours.

Éviter les dialogues répétitifs et les réponses génériques.

Prévoir plusieurs formulations et des réponses adaptées au contexte.

7.2 Invitations par message

Le joueur peut envoyer une invitation depuis une conversation.

Exemple :
« Ça te dit d’aller manger ce soir ? »

Le système doit proposer de sélectionner :

* Le lieu.
* L’heure.
* Les participants.
* Le type d’activité.

L’invitation est ensuite envoyée aux contacts.

Chaque destinataire répond selon sa disponibilité et sa personnalité.

Les réponses possibles comprennent :

* Acceptation.
* Refus.
* Proposition d’un autre horaire.
* Proposition d’un autre lieu.
* Demande de précisions.

Une invitation acceptée crée un événement réel dans le calendrier et modifie les emplois du temps concernés.

7.3 Conversations de groupe

Créer de véritables groupes.

Le joueur peut :

* Créer un groupe.
* Lui donner un nom.
* Ajouter des contacts.
* Envoyer des messages.
* Recevoir des réponses de plusieurs participants.
* Organiser une activité collective.

Les participants ne doivent pas tous répondre en même temps systématiquement.

7.4 Appels

Créer un système d’appels entrants et sortants.

Prévoir une interface d’appel avec :

* Nom du contact.
* Photo.
* Durée.
* Accepter.
* Refuser.
* Raccrocher.
* Historique.

Les appels peuvent déclencher des conversations contextuelles et des propositions d’activité.

8. Réseau social fictif

Créer un réseau social intégré au téléphone.

Le joueur peut :

* Publier des photos.
* Publier des actualités.
* Consulter les publications.
* Suivre des personnages.
* Aimer des publications.
* Commenter.
* Réagir.
* Consulter les tendances.
* Recevoir des notifications.

Les autres personnages doivent également publier du contenu.

Les publications peuvent être liées à des événements réels du jeu.

Exemple : un ami publie une photo du restaurant où il vient de manger.

Le joueur peut réagir ou lui envoyer un message.

La popularité du joueur influence les interactions médiatiques.

9. Applications supplémentaires

Créer des applications réellement utilisables :

* Banque.
* Calendrier.
* GPS.
* Contacts.
* Messagerie.
* Appels.
* Réseau social.
* Actualités.
* Club.
* Agent.
* Immobilier.
* Garage.
* Réservations.
* Boutique en ligne.
* Gestion du dressing.
* Statistiques de carrière.

Chaque application doit avoir une utilité concrète et utiliser les mêmes données que les systèmes physiques du jeu.

⸻

PARTIE IV — EMPLOI DU TEMPS ET ACTIVITÉS SOCIALES

10. Système de disponibilité

Chaque personnage important possède un emploi du temps.

Sa disponibilité dépend de :

* L’heure.
* La journée.
* Ses obligations.
* Son travail.
* Ses entraînements.
* Ses événements.
* Ses activités personnelles.

Il ne doit pas être possible de téléporter automatiquement tous les personnages au même endroit sans logique.

Quand un ami accepte une invitation, le jeu doit vérifier qu’il peut réellement participer.

Si le joueur propose une activité pendant un entraînement, un match ou un autre rendez-vous, le personnage doit pouvoir refuser ou proposer un autre horaire.

11. Organiser une journée libre

Le joueur doit pouvoir créer son propre programme.

Exemple :

08 h 30 : réveil.

09 h 00 : petit-déjeuner.

10 h 00 : entraînement.

12 h 30 : retour chez lui.

13 h 00 : déjeuner.

14 h 00 : message à un ami.

15 h 00 : rendez-vous dans un centre commercial.

18 h 00 : retour à la maison.

20 h 00 : dîner au restaurant avec des amis.

22 h 30 : retour chez lui.

Cette journée doit pouvoir être organisée librement, sans devoir suivre une mission.

12. Activités entre amis

Développer une bibliothèque d’activités collectives.

Chaque activité doit avoir :

* Un lieu.
* Une durée.
* Un coût éventuel.
* Un nombre de participants.
* Des conditions d’accès.
* Des animations.
* Des interactions.
* Une conséquence éventuelle sur les relations.

Prévoir notamment :

Restaurants

* Réservation.
* Arrivée.
* Accueil.
* Choix de la table.
* Installation.
* Commande.
* Repas.
* Discussion.
* Paiement.

Cafés

* Commander.
* S’asseoir.
* Discuter.
* Regarder les passants.

Shopping

* Se retrouver dans une boutique.
* Regarder des articles.
* Essayer des vêtements.
* Donner son avis.
* Acheter.

Loisirs

* Cinéma.
* Bowling.
* Parc.
* Plage.
* Salle de sport.
* Activités sportives.
* Événements publics.

Sorties

* Organiser un rendez-vous.
* Se retrouver.
* Se déplacer ensemble.
* Changer de destination.
* Prolonger la sortie.

Le joueur doit pouvoir interrompre ou modifier une activité.

13. Relations et évolution sociale

Les relations doivent évoluer naturellement.

Prévoir plusieurs dimensions internes :

* Confiance.
* Familiarité.
* Affinités.
* Respect.
* Historique commun.
* Disponibilité à participer à des activités.

Ne pas afficher obligatoirement une barre de relation au joueur.

Les conséquences doivent surtout être visibles à travers les comportements et les conversations.

Un ami proche peut :

* Proposer plus souvent des activités.
* Envoyer des messages spontanés.
* Se souvenir des moments partagés.
* Accepter plus facilement une invitation.

Un personnage qui connaît peu le joueur doit se comporter différemment.

⸻

PARTIE V — INTERACTIONS PHYSIQUES DANS LE MONDE

14. Système universel d’interaction

Créer un système d’interaction commun.

Quand le joueur s’approche d’un objet ou d’un personnage, afficher les actions possibles.

Exemples :

* Parler.
* Saluer.
* S’asseoir.
* Ouvrir.
* Entrer.
* Acheter.
* Examiner.
* Utiliser.
* Commander.
* Conduire.
* Inviter.
* Interagir.

Les interactions doivent dépendre du contexte.

Ne pas afficher des actions impossibles.

Prévoir des animations pour les interactions principales.

15. Conversations en face à face

Le joueur doit pouvoir parler aux personnages rencontrés.

Créer un système de dialogue contextuel.

Les sujets peuvent concerner :

* Le football.
* La ville.
* Les activités.
* Les événements.
* Les relations.
* Les actualités.
* Les sorties.
* Les expériences passées.

Les personnages doivent réagir à ce que le joueur dit.

Prévoir plusieurs choix de réponse.

Les conversations doivent être courtes ou longues selon la situation.

Le système doit éviter que chaque personnage répète les mêmes phrases.

16. Animations et transitions

Les interactions doivent être visuellement crédibles.

Prévoir :

* Saluer.
* Serrer la main.
* S’asseoir.
* Se lever.
* Marcher ensemble.
* Entrer dans un bâtiment.
* Sortir d’un bâtiment.
* Utiliser son téléphone.
* Commander.
* Manger.
* Conduire.
* Ouvrir une porte.

Éviter les téléportations visibles entre les animations.

Utiliser des transitions adaptées.

⸻

PARTIE VI — MONDE OUVERT ET SIMULATION DE LA VILLE

17. Architecture de la ville

La ville doit être conçue comme un espace réellement explorable.

Créer des zones ayant chacune une identité :

* Centre-ville.
* Quartier résidentiel.
* Quartier luxueux.
* Quartier commerçant.
* Quartier populaire.
* Quartier touristique.
* Zone sportive.
* Zone de loisirs.

Chaque quartier doit disposer de lieux utiles et de personnages adaptés à son environnement.

18. Circulation et mobilité

Créer un système de circulation crédible.

Les voitures doivent :

* Suivre les routes.
* Respecter les intersections.
* S’arrêter aux feux.
* Éviter les obstacles.
* Se garer.
* Circuler à différentes vitesses.

Les piétons doivent utiliser les trottoirs et les passages adaptés.

Le système doit être optimisé pour ne pas pénaliser les performances.

19. Cycle jour/nuit et météo

Créer :

* Lever du soleil.
* Journée.
* Coucher du soleil.
* Nuit.
* Éclairage public.
* Éclairage intérieur.
* Variations de météo.
* Pluie.
* Ciel couvert.
* Soleil.
* Ambiance nocturne.

Les activités, les commerces et les personnages doivent réagir à l’heure.

20. GPS et navigation

Créer un système de navigation connecté à la carte réelle du jeu.

Chaque destination doit posséder :

* Un identifiant.
* Une position.
* Une catégorie.
* Des horaires éventuels.
* Des conditions d’accès.

Le GPS doit calculer un trajet sur les routes disponibles.

Il doit fonctionner à pied et en voiture.

Il doit être possible de définir une destination en sélectionnant un lieu sur la carte ou depuis une conversation.

⸻

PARTIE VII — COMMERCES ET ÉCONOMIE INTERACTIVE

21. Boutiques physiques

Chaque commerce doit être une véritable scène interactive.

Le joueur doit pouvoir :

* Voir le commerce depuis la rue.
* Entrer.
* Explorer l’intérieur.
* Regarder les produits.
* Interagir avec les vendeurs.
* Essayer les produits lorsque c’est pertinent.
* Acheter.
* Payer.
* Récupérer ses achats.

Créer une identité visuelle propre à chaque boutique.

22. Inventaire

Créer un inventaire centralisé.

Les achats doivent être conservés.

Chaque objet possède :

* Un identifiant.
* Un nom.
* Une catégorie.
* Un prix.
* Une description.
* Un modèle 3D ou une représentation adaptée.
* Des propriétés.
* Un état de possession.

Les vêtements achetés doivent être utilisables.

Les véhicules doivent apparaître dans le garage.

Les propriétés doivent apparaître dans le patrimoine.

23. Paiement

Toutes les transactions doivent être reliées au système bancaire.

Lors d’un achat :

1. Vérifier le solde.
2. Confirmer l’achat.
3. Débiter le compte.
4. Ajouter l’objet à l’inventaire.
5. Enregistrer la transaction.
6. Mettre à jour le patrimoine.

Ne jamais afficher un achat réussi si la transaction n’a pas réellement été enregistrée.

⸻

PARTIE VIII — VOITURES ET DÉPLACEMENTS

24. Système automobile

Chaque véhicule doit posséder :

* Un modèle 3D.
* Un intérieur.
* Des portes.
* Des roues.
* Des phares.
* Une caméra intérieure.
* Une caméra extérieure.
* Des caractéristiques de conduite.

Créer une physique de conduite agréable, réaliste mais accessible.

25. Garage

Le garage doit afficher les véhicules réellement possédés.

Le joueur peut :

* Sélectionner un véhicule.
* Le sortir.
* Le ranger.
* Changer de véhicule.
* Consulter ses caractéristiques.
* Personnaliser certains éléments.

26. Déplacements avec des amis

Permettre au joueur de proposer à ses amis de monter dans son véhicule lorsque les conditions le permettent.

Les passagers doivent :

* Entrer dans le véhicule.
* S’installer.
* Rester présents pendant le trajet.
* Sortir à destination.

Cette fonctionnalité doit être connectée aux invitations et aux activités sociales.

⸻

PARTIE IX — LOGEMENTS ET VIE À DOMICILE

27. Visite et achat

Les logements doivent pouvoir être visités physiquement.

Le joueur peut entrer dans une agence, consulter les biens et demander une visite.

Lors de la visite, il doit pouvoir explorer les pièces.

L’achat doit enregistrer le logement dans ses propriétés.

28. Intérieur interactif

Prévoir :

* Salon.
* Cuisine.
* Chambre.
* Salle de bain.
* Bureau.
* Dressing.
* Terrasse.
* Jardin selon le logement.

Le joueur peut interagir avec certains objets.

Exemples :

* S’asseoir sur le canapé.
* Se coucher.
* Utiliser la télévision.
* Changer de tenue.
* Consulter son téléphone.
* Manger.
* Inviter un ami.

29. Inviter des contacts chez soi

Depuis le téléphone, le joueur peut inviter des amis.

Les invités doivent :

* Recevoir l’invitation.
* Répondre.
* Se rendre au logement.
* Arriver.
* Entrer.
* Interagir avec le joueur.
* Repartir.

Prévoir des animations et des conversations.

⸻

PARTIE X — CARRIÈRE ET UNIVERS FOOTBALLISTIQUE

30. Une carrière complète et cohérente

Le football doit être une partie majeure du jeu, mais il ne doit pas empêcher la liberté personnelle.

Créer un calendrier de club.

Le joueur doit pouvoir :

* Participer aux entraînements.
* Préparer les matchs.
* Jouer.
* Simuler certains matchs.
* Consulter les statistiques.
* Gérer les contrats.
* Discuter avec son agent.
* Changer de club.

31. Relations au club

Les coéquipiers sont des personnages à part entière.

Ils doivent posséder :

* Une identité.
* Une personnalité.
* Un rôle sportif.
* Des statistiques.
* Des relations.
* Un emploi du temps.

Le joueur peut les contacter depuis son téléphone et leur proposer des sorties.

Leur disponibilité doit tenir compte des obligations sportives.

32. Progression sportive

Les entraînements doivent réellement influencer les compétences.

Prévoir une progression :

* Technique.
* Physique.
* Tactique.
* Mentale.
* Spécifique au poste.

Les progrès doivent être sauvegardés et visibles dans les statistiques.

33. Matchs et compétitions

Les matchs doivent utiliser les systèmes sportifs existants ou être développés de manière cohérente.

Les résultats doivent alimenter :

* Classements.
* Statistiques.
* Actualités.
* Réputation.
* Sélections.
* Contrats.
* Transferts.

Les autres clubs doivent également évoluer.

⸻

PARTIE XI — MÉDIAS, NOTORIÉTÉ ET ÉVÉNEMENTS

34. Popularité

La popularité du joueur doit évoluer selon :

* Ses performances.
* Son club.
* Ses résultats.
* Ses publications.
* Ses événements publics.
* Sa carrière.

Elle peut influencer :

* Les réactions des habitants.
* Les demandes de photos.
* Les invitations.
* Les sponsors.
* Les articles de presse.

35. Événements

Créer des événements programmés et spontanés.

Exemples :

* Cérémonies sportives.
* Remises de prix.
* Événements de sponsors.
* Soirées du club.
* Anniversaires.
* Événements publics.
* Rencontres avec des personnalités fictives.
* Événements culturels et sportifs.

Le joueur peut recevoir une invitation sur son téléphone.

Il peut accepter, refuser ou proposer une autre date.

⸻

PARTIE XII — SAUVEGARDE ET DONNÉES

36. Sauvegarder l’intégralité de la vie

La sauvegarde doit conserver :

* Le joueur.
* Son apparence.
* Ses vêtements.
* Son argent.
* Ses propriétés.
* Ses voitures.
* Ses contacts.
* Ses relations.
* Ses conversations importantes.
* Son calendrier.
* Ses activités.
* Sa carrière.
* Les résultats sportifs.
* L’état du monde.
* Les événements pertinents.

Utiliser des identifiants stables pour éviter de perdre les relations entre les objets.

Prévoir une sauvegarde automatique et une sauvegarde manuelle.

Ne jamais écraser une sauvegarde valide sans mécanisme de sécurité.

⸻

PARTIE XIII — ARCHITECTURE ET EXIGENCES TECHNIQUES

37. Organisation du code

Inspecter le projet existant avant de modifier quoi que ce soit.

Conserver les technologies et les services existants lorsqu’ils sont adaptés.

Organiser le code en systèmes indépendants, avec des interfaces clairement définies.

Éviter un fichier unique contenant toute la logique du jeu.

Prévoir notamment :

* PopulationManager.
* CharacterManager.
* NPCBehaviorSystem.
* RelationshipManager.
* PhoneSystem.
* MessagingSystem.
* ContactManager.
* CalendarSystem.
* ActivityManager.
* WorldSimulation.
* CityManager.
* TrafficSystem.
* NavigationSystem.
* InteractionSystem.
* InventorySystem.
* EconomySystem.
* VehicleManager.
* PropertyManager.
* CareerManager.
* FootballSimulation.
* SaveManager.

Ces noms sont des propositions d’organisation. Tu peux choisir une meilleure architecture si elle est plus fiable.

38. Performance

Le jeu doit rester fluide même lorsque la ville est animée.

Utiliser :

* Instancing.
* LOD.
* Frustum culling.
* Chargement par zone.
* Déchargement des objets éloignés.
* Pooling.
* Optimisation des textures.
* Réduction des calculs par image.
* Simulation simplifiée des personnages éloignés.

Les personnages proches du joueur peuvent disposer de comportements complexes.

Les habitants éloignés doivent être simulés de manière plus légère.

Ne jamais sacrifier la fluidité pour afficher des milliers de personnages inutiles.

39. Compatibilité

Conserver le fonctionnement du projet sur son environnement actuel.

Vérifier :

* Le lancement local.
* Le déploiement.
* Le chargement des ressources.
* Les sauvegardes.
* Les connexions existantes.
* La compatibilité avec les appareils visés.

Ne pas casser GitHub Pages ou Supabase si ces services sont effectivement utilisés.

⸻

PARTIE XIV — MÉTHODE DE TRAVAIL AUTONOME

40. Tu dois agir comme une équipe complète

Tu dois prendre en charge les décisions de conception et d’implémentation.

Tu n’as pas besoin de me demander de choisir chaque animation, chaque variable, chaque nom de fonction ou chaque détail technique.

Lorsque plusieurs solutions sont possibles :

1. Étudie les avantages et les inconvénients.
2. Choisis la solution la plus fiable.
3. Implémente-la.
4. Teste-la.
5. Documente-la.

Ne me demande une précision que lorsqu’une décision réellement importante ne peut pas être prise raisonnablement sans moi.

41. Ne pas s’arrêter à une maquette

Une interface n’est pas une fonctionnalité.

Un bouton doit déclencher une vraie action.

Une invitation doit modifier les emplois du temps.

Une conversation doit conserver son historique.

Une voiture doit être utilisable.

Un logement doit être accessible.

Une activité doit se dérouler.

Un personnage doit avoir une identité persistante.

Une sauvegarde doit restaurer réellement l’état du jeu.

Chaque fonctionnalité doit être testée dans le jeu.

42. Tests de bout en bout

Créer des scénarios complets et les exécuter.

Scénario A : organiser un restaurant

Le joueur ouvre son téléphone, sélectionne trois amis, crée une invitation, reçoit les réponses, choisit un restaurant, rejoint les amis, s’installe à table, commande et termine le repas.

Scénario B : rencontrer un nouveau personnage

Le joueur se promène dans la ville, rencontre un personnage, engage une conversation, fait connaissance, ajoute le personnage à ses contacts, puis lui envoie un message plus tard.

Le personnage doit conserver son apparence et son identité.

Scénario C : sortie en voiture

Le joueur contacte un ami, propose une sortie, récupère son véhicule, retrouve son ami, le fait monter et se rend à destination.

Scénario D : journée libre

Le joueur passe une journée entière sans participer à une activité de football.

Il organise son emploi du temps, mange, sort, fait du shopping et retrouve des amis.

Le jeu ne doit pas le forcer à participer à un entraînement ou à un match qui n’est pas obligatoire à cet instant.

Scénario E : sauvegarde

Le joueur réalise plusieurs activités, sauvegarde, quitte et recharge.

Les relations, les contacts, les achats, les véhicules, les propriétés et le calendrier doivent être conservés.

43. Documentation obligatoire

Maintenir :

* PROJECT_STATUS.md.
* ARCHITECTURE.md.
* SYSTEMS_SPECIFICATION.md.
* BUG_TRACKER.md.
* TEST_REPORT.md.
* CHANGELOG.md.
* TODO.md.

Pour chaque fonctionnalité, indiquer :

* Ce qui existe déjà.
* Ce qui a été modifié.
* Ce qui fonctionne.
* Ce qui reste à développer.
* Les tests réalisés.
* Les problèmes connus.

Ne pas annoncer une fonctionnalité comme terminée si elle n’a pas été vérifiée.

⸻

PARTIE XV — CRITÈRE FINAL DE RÉUSSITE

Le résultat doit être un monde dans lequel le joueur peut réellement vivre.

Je veux pouvoir me réveiller, regarder mon téléphone, voir un message d’un ami, lui répondre, proposer un restaurant à plusieurs personnes, me préparer, sortir de chez moi, prendre ma voiture, retrouver mes amis, manger avec eux, rentrer, publier une photo, recevoir une invitation pour le lendemain et organiser ma prochaine journée.

Je veux que les habitants soient différents les uns des autres, qu’ils aient leurs propres activités et qu’ils ne donnent pas l’impression d’être des clones.

Je veux que les relations aient une continuité.

Je veux que les commerces, les véhicules, les logements, les activités, les voyages et le football soient reliés au même monde.

Je veux que le joueur ait toujours quelque chose à découvrir, sans jamais être obligé de suivre un scénario imposé.

Tu dois développer une véritable simulation de vie ouverte, et non un jeu de football auquel on a ajouté quelques bâtiments et un téléphone décoratif.

INSTRUCTION FINALE

Commence par analyser l’ensemble du projet existant et établir précisément ce qui fonctionne déjà.

Ensuite, prends en charge l’architecture, la programmation, les modèles, les comportements, les interfaces et les tests.

Ne me demande pas de découper ce document en centaines de prompts.

Ne te contente pas de m’expliquer ce qu’il faudrait faire : réalise le travail dans le projet.

Si tout ne peut pas être terminé en une seule session, avance dans le maximum de tâches réalisables, sauvegarde ton travail et mets à jour les fichiers de suivi pour pouvoir reprendre exactement là où tu t’es arrêté.

Prends des initiatives et construis le jeu le plus complet et cohérent possible, tout en restant honnête sur ce qui a réellement été développé et testé.
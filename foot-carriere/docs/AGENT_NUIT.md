# Journal des agents — où on en est

## 18/12/2026 ~22h–23h30 (agent de Chabbat, passage 2, suite) — tâche 4 NON publiée
TENTÉ : tâche 4 « Stade du club accessible à tout moment ». Code complet mais PAS poussé (règle des 3 tours) : il est sauvegardé dans `docs/wip/stade_tache4.patch` (appliquer avec `git apply foot-carriere/docs/wip/stade_tache4.patch` depuis la racine du dépôt, sur la v15.1).
Contenu du patch : ville.js — intérieur du stade = modèle existant `stade_grand` (échelle .78) placé en ST={x:6000,z:0}, public masqué et sièges aux couleurs du club (c.col) ; déplacements limités à une ellipse 40×28 m (pied des gradins mesuré au rayon : ~47,7 m en x, ~33,7 m en z), caméra ellipse 45×31,5 ; spots sortie (−14;25), siège à ton nom (4;26, étiquette label()), loge VIP (0;−26), pelouse (0;0) ; enterStade (carrière joueur, ville du club ou club sans ville réelle, pas de −4 h à +3 h du match du jour ; nuit = « entrée du personnel »), exitStade, stAction (s'asseoir +3 forme ; verre 8 € ; inviter en loge/pelouse via V.TEL.invite([], 'stade:loge') ; entraînement libre : tirs = mini-jeu V.api.train, coups francs/jongles simulés, bonus trainSim(1) une fois par jour via V.save.freeTr) ; bouton « 🚪 Entrer dans le stade » dans clubSpot ; goNextEvent ressort du stade. telephone.js — lieux « 🥂 Loge VIP du stade » / « 🏟️ Pelouse du stade », invite(pre, placeId), placeSpot('stade:*') = spot du club. sorties.js — type 'stade' (amis en loge/pelouse si tu es dans le stade, sinon devant l'entrée → « Entrer ensemble dans le stade »), verre en loge 15 €/pers., entraînement ensemble ; caméra tournée vers les amis à la rencontre.
VÉRIFICATEUR : tour 1 pas OK (spots sous la tribune → écran gris, pas de collision) → corrigé ; tour 2 fonctionnement OK mais 3 défauts visuels → corrigés ; tour 3 pas OK, 2 défauts restants (voir BUG_TRACKER n°20).
PROCHAINE TÂCHE EXACTE (agent) : appliquer le patch, corriger les 2 défauts du BUG_TRACKER n°20 — (a) dans meet(), calculer le centre des invités depuis anchor(inv) (ou appeler frame(0) avant) au lieu de filtrer sur visible ; (b) dans act(v==='entrer'), après enterStade(), placer le joueur au spot de la loge (inv.place 'stade:loge') ou de la pelouse avant de rouvrir la fenêtre — puis refaire la vérification complète (stade : entrée par le bouton, chaque spot en yaw 0/π, bords au joystick, invitations loge/pelouse dedans et dehors, jour de match, Paris, non-régression), puis publier en v15.2. Ensuite tâche 5 (villa, magasins, voyages — logique).


## 18/12/2026 ~20h40–22h (agent de Chabbat, passage 2) — v15.1
FAIT : tâche 3 « Sorties entre amis reliées aux invitations » — module `sorties.js` (chargé par ville.js après telephone.js ; s'il rate, le jeu marche comme avant). État par invitation : inv.so 'wait' → 'live' → 'met' → 'fin' ; inv.city = ville de l'invitation. Invités acceptés qui apparaissent au lieu (makePerson + étiquette), retards selon la personnalité, rencontre + activités par lieu (resto, match amical avec leurs noms via startFriendly(fmt, noms), boutique via spotAct, séance en plus, soirée chez toi), amitié/souvenirs, lapin (−8, reproche dans reply()), départ (−2), bouton « 🎉 Mes amis » pour rouvrir le choix.
VÉRIFICATEUR : tour 1 pas OK (4 défauts + mineurs) → corrigé → tour 2 OK (voir TEST_REPORT.md).

PROCHAINE TÂCHE EXACTE (agent) : tâche 4 « Stade du club accessible à tout moment » avec les modèles existants uniquement (le spot kind 'club' de ville.js = stade ; regarder ce qui existe déjà dans clubSpot() et 3d/) : entrer au stade n'importe quand (cohérence : pas pendant un match d'un autre événement ; la nuit = accès joueurs), siège à ton nom (s'asseoir, plaque au nom du joueur), loges VIP où viennent les coéquipiers invités via le téléphone (ajouter le lieu « Loge VIP du stade » dans places() de telephone.js ; sorties.js gère déjà l'arrivée des invités — kind 'club'), entraînement libre sur la pelouse seul ou avec invités (tirs, coups francs, jongles : réutiliser V.api.train / mini-jeux existants). AUCUNE nouvelle 3D construite en code.


## 18/12/2026 ~18h–19h30 (agent de Chabbat, passage 1, suite) — v15.0
FAIT : tâche 2 « Téléphone » — module `telephone.js` (messagerie persistante, contacts = vrais joueurs via villeCareer().mates + coach + agent + potes + compagne, appels, invitations lieu/heure/participants avec réponses selon dayEvents et une personnalité déterministe par contact, groupes, mémoire). Barre du haut de « Ma ville » réparée sur iPhone (portrait sur 2 lignes, paysage compacté).
VÉRIFICATEUR : tour 1 pas OK (4 problèmes) → tour 2 pas OK (chevauchement GPS) → tour 3 OK (voir TEST_REPORT.md).

PROCHAINE TÂCHE EXACTE (agent) : tâche 3 « Sorties entre amis reliées aux invitations » — quand une invitation (V.save.tel.inv, réponses rep[w].r==='oui') arrive à son heure : faire apparaître les invités acceptés (personnages existants, makePerson, comme spawnGuests) au lieu choisi (placeSpot dans telephone.js ; 'home' = chez toi, comme les potes invités), activité selon le lieu (resto : manger/payer via food(), city stade : match amical avec eux (startFriendly avec leurs noms en coéquipiers), boutique : shopping ensemble, centre : séance en plus) ; si le joueur ne vient pas (pas près du lieu dans l'heure) → les amis sont vexés (amitié −, message « On t'a attendu… ») ; s'il vient → amitié +, souvenir (mem ok). Retards possibles selon la personnalité. Ne pas casser jour de match ni téléphone.


## 18/12/2026 ~16h40–18h (agent de Chabbat, passage 1) — v14.9
Choix : l'agent de Chabbat suit l'ORDRE DE TRAVAIL « logique de jeu, sans nouvelle 3D ». L'intégration de lyon_recamier.glb / groupama.glb (prochaine tâche de la session Blender ci-dessous) reste à faire plus tard (pas commencée, rien cassé).
FAIT : tâche 1 « Jour de match pour tous les clubs » — module `jourdematch.js` (chargé par ville.js ; si son chargement rate, le jeu marche comme avant).
- Agenda du jour de match (carrière joueur) : 📞 appel du coach (KO −10 h), 📋 réunion obligatoire au centre (KO −4 h, 45 min, tolérance 20 min), 🚌 bus du club devant le centre (KO −2 h 30, tolérance 10 min ; ✈️ en LDC à l'extérieur).
- Séquence : bus → arrivée → vestiaire (maillot floqué, discours) → tunnel → match (titulaire : jouer/simuler ; remplaçant : vrai match depuis le banc avec entrée à la 60e, ou résumé minute par minute depuis le banc).
- Conséquences : amendes (entraînement 1 j de salaire, réunion 2 j, bus 1 j, match 7 j), humeur du coach (V.save.clubRel), presse (V.save.presse), messages du coach (V.save.msgs, base de la messagerie), banc forcé (api setBench, restauré si absent), humeur < 35 → banc.
- index.html : careerSimInstant(opt.absent) + liste des buts (ev) ; villeCareer donne mode/bench/meNum/pos ; api setBench. Moteur de match non touché.
- Téléphone : onglet 📣 Club.
VÉRIFICATEUR : tour 1 pas OK (erreur JS toastV préexistante en quittant la ville + 4 textes) → corrigé → tour 2 OK (voir TEST_REPORT.md).

PROCHAINE TÂCHE EXACTE (agent) : tâche 2 « Téléphone » — messagerie persistante (réutiliser V.save.msgs, ajouter des conversations par contact), contacts = vrais joueurs du club via villeCareer().mates + coach (nom : COACHS dans jourdematch.js) + agent + potes (V.save.friends) ; invitations (lieu, heure, participants) avec réponses selon l'emploi du temps (dayEvents) et une personnalité par contact (déterministe, hash du nom) ; groupes ; mémoire des conversations. Faire un module séparé `telephone.js` comme jourdematch.js. Puis tâche 3 (sorties reliées aux invitations).


## 18/12/2026 15h–16h (session avec Alone sur son Mac, Blender)
FAIT :
- Première zone de référence Lyon (rue Juliette Récamier → Part-Dieu) construite dans Blender à partir des VRAIES données OpenStreetMap : 816 bâtiments (hauteurs d'après le nombre d'étages OSM), 1 702 tronçons de rues avec leur vraie largeur.
- Façades lyonnaises/haussmanniennes texturées (pierre avec assises, encadrements, fenêtres à petits bois, garde-corps en fer forgé, bandeaux, rez-de-chaussée commerçants avec enseignes) — 5 variantes de couleur. Asphalte et trottoirs : textures Poly Haven CC0.
- Export : foot-carriere/3d/lyon/lyon_recamier.glb (6,7 Mo, sans arbres : l'arbre Poly Haven fait 2 M de triangles, trop lourd pour iPhone). Données OSM brutes : 3d/lyon/lyon_recamier_osm.json (ODbL, attribution obligatoire).
- Le .blend source est sur le Mac d'Alone : ~/Desktop/Alonek27/lyon_recamier.blend (78 Mo, pas dans le repo).
- Page d'aperçu jouable : foot-carriere/lyon.html (balade à pied, joystick + glisser pour regarder). Testée Playwright iPhone paysage : charge sans erreur JS (seul un 404 favicon). Capture : docs/lyon_recamier_apercu.png
- Vitrines éclairées avec rayonnages (rez-de-chaussée).
- PAS encore intégré à « Ma ville » (ville.js). Pas de vérificateur indépendant (manque de temps).

- Groupama Stadium (1er jet, 16h) : 3d/lyon/groupama.glb (3,7 Mo) fait dans Blender — pelouse avec vrais marquages, ~58 rangées de gradins rouges (tribune basse + haute), toit blanc, rampe de projecteurs, façade. Dimensions approximatives (OpenStreetMap indisponible à ce moment-là). Aperçu : lyon.html?lieu=groupama (testé Playwright iPhone, pas d'erreur JS). Capture : docs/groupama_apercu.png. À améliorer avec Alone : forme exacte (OSM), façade à lamelles, écrans géants, bancs de touche, tunnel, vestiaires, supporters.

IMPORTANT : Alone ne veut AUCUN mode/tuile séparé — tout dans « Ma ville » (mode Carrière). Les tuiles ajoutées en v14.7 ont été retirées en v14.8.

PROCHAINE TÂCHE EXACTE (agent) :
1. Intégrer 3d/lyon/lyon_recamier.glb dans ville.js quand la ville = Lyon : charger le glb, collisions depuis les emprises des bâtiments de lyon_recamier_osm.json (projection : LAT0=45.7645, LON0=4.8555, x=(lon-LON0)*111320*cos(LAT0), y=(lat-LAT0)*110540 ; glTF : three x = x, three z = -y), point d'apparition rue Juliette Récamier, garder les boutiques/maison existantes accessibles (les replacer sur des rez-de-chaussée réels), mention « © contributeurs OpenStreetMap ». Ne rien casser pour les autres villes.
2. Arbres : instancier un arbre léger existant (3d/) aux positions natural=tree de l'OSM (InstancedMesh).
3. Améliorations visuelles à faire avec Alone dans Blender : vitrines éclairées/intérieurs visibles, toits en zinc mansardés, balcons en relief, Part-Dieu (gare, centre commercial, tour Crayon) modélisés à part, puis Groupama Stadium.
4. Utiliser groupama.glb comme stade de l'OL (et base du « kit stade » pour les autres clubs) dans le jour de match.
Ensuite reprendre l'ORDRE DE TRAVAIL des prompts (jour de match, téléphone…).

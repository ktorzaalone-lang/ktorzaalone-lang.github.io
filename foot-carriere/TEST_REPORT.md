# Rapport de tests

## v15.4 — visite de villa avant achat (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932 et 932×430, UA iPhone)
- Tour 1 : pas OK — intérieur vide après ✕ + réouverture de la ville (ancien, `V.inter` en cache, aussi après un match depuis la ville) ; toast d'accueil sur l'étiquette de l'agent ; agent « Claire » à silhouette masculine. Bug n°23 (minicarte) vérifié corrigé.
- Tour 2 : réouverture OK (maison, visite, STRIDE LAB, Maison Vérane, stade reconstruits, aussi après un match), agent renommé Julien ; reste le toast d'accueil sur l'étiquette → toast supprimé, accueil dit à la 1re pièce.
- Tour 3 : **OK**, aucune erreur JS. Étiquette de l'agent libre 5,5 s à l'entrée (portrait + paysage) ; agence (Lyon, Paris ×1,8, fermée à 20h, GPS) ; offre devant la maison ; 4 pièces commentées, jamais « ⚽ Jouer » ; négociation −9 % 1×/jour ; achat ; « réfléchir » ; revente 90 % ; ✕ pendant la visite puis réouverture ; sauvegardes fc_vie/footcarriere_v2 après rechargement ; match, téléphone, stade, voyage Paris.
- Mineurs restants : 1er toast de visite long pour 2,2 s ; BUG n°25.
- Limite : émulation, pas un vrai iPhone.

## v15.3 — étiquettes (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932 et 932×430, UA iPhone)
- Tour 1 : pas OK — noms longs OK, mais le masquage des étiquettes du stade était inversé (masquées dans le bon sens, visibles sur la barre dans l'autre). Refait par projection à l'écran.
- Tour 2 : **OK**, aucune erreur JS. 7 cas du stade (sortie/siège/loge en yaw 0 et π, assis) en portrait et paysage : rien sur la barre du haut, étiquettes visibles dans le bon sens. 6 amis sur la pelouse : noms entiers. Non-régression (tour 1 et 2) : menu, match rapide, maison, STRIDE LAB, stade, jour de match simulé, téléphone, resto, Paris, sauvegardes après reload.
- Limite : émulation, pas un vrai iPhone.

## v15.2 — stade du club accessible (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932, UA iPhone)
- Tour 1 : pas OK — écran noir au retour du mini-jeu « Tirs au but » (pièce stade restée active), ami en partie hors champ après « Entrer ensemble » (pelouse), + mineurs (bonus rejouable/écrasé, gradins OL gris, siège tourné vers la tribune, étiquettes collées à la caméra, travelling à la sortie). Tout corrigé.
- Tour 2 : **OK sur le fond** (tirs + retour devant le stade à +30 min, bonus 1×/jour, entraînement officiel sans saut à 22h30, ✕ dans le stade/la maison puis réouverture, entrer ensemble 1/4 et 4/4, gradins bleus, siège, sortie, non-régression) ; 4 défauts visuels mineurs → corrigés.
- Tour 3 : les 4 corrections vérifiées (cadrage de 4 à 7 amis, gradins bleu marine, plus de « +2 % » trompeur), points du tour 2 et non-régression (menu, match rapide, jour de match complet simulé, sauvegardes footcarriere_v2 / fc_vie après reload) OK, aucune erreur JS. Restent 2 défauts visuels mineurs, aussi présents au tour 2 jugé OK : noms longs coupés dans les étiquettes (ancien, BUG n°21) et étiquettes du stade sur la barre du haut quand la caméra est côté tribune (BUG n°22). Publié car l'état est meilleur que celui validé au tour 2.
- Vérifié aussi : refus en carrière entraîneur, jour de match −4 h, Parc des Princes (Paris), message de nuit ; bords au joystick tactile dans 8 directions (on reste dans l'ellipse) ; caméra jamais dans une tribune sur les 4 spots (yaw 0 et π).
- Limite : émulation, pas un vrai iPhone.

## v15.1 — sorties entre amis (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932, UA iPhone)
- Tour 1 : pas OK (aucune erreur JS, scénarios aboutis, mais 4 défauts) — fenêtre « Tes amis sont là » fermée en touchant le fond sans moyen de la rouvrir ; retard compté depuis l'heure du RDV au lieu de l'arrivée de l'invité ; étiquettes de noms superposées (et énormes dans le salon) ; invitation de Lyon déclenchée à Paris. + mineurs (invité pas encore arrivé remercié, accords, texte « à Centre d'entraînement », pas de toast après un saut de temps, invité sur la position de départ devant la maison). Tout corrigé.
- Tour 2 : **OK**, aucune `pageerror` ni console.error. Vérifié : invitation resto entièrement par l'interface (réponses en temps de jeu, personnage devant le resto, dîner 60 €, forme +12, disparition, remerciement) ; city stade → match amical avec les noms des invités ; chez toi (salon et devant la maison) ; lapins (attente ailleurs, sommeil/skip, autre ville) avec amitié −8, message et reproche ; retard ≥ 12 min annoncé ; « Enfin te voilà » ; départ > 30 min ; bouton « 🎉 Mes amis » ; anciennes invitations ignorées ; rechargements (sortie finie reste finie, sortie en cours retrouve son personnage) ; non-régression téléphone, jour de match, menu, match rapide, sauvegardes footcarriere_v2 / fc_vie.
- Limite : émulation, pas un vrai iPhone.

## v15.0 — téléphone (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932 et 932×430, UA iPhone)
- Tour 1 : pas OK — barre du haut hors écran en portrait (📱 et badge invisibles, défaut ancien), remerciement « mémoire » avant la sortie, contact Coach en mode entraîneur, réponse différée trop tôt. Corrigé.
- Tour 2 : pas OK — le bandeau GPS chevauchait la 2e ligne de boutons en portrait. Corrigé.
- Tour 3 : **OK**, aucune erreur JS. Vérifié : contacts (vrais joueurs OL), conversations, coach/agent, appels, invitation (réponses en temps de jeu, ✅/❌, rappel 30 min), refus à l'heure de l'entraînement et la veille de match, groupes, mémoire après la sortie, persistance après rechargement, clics réels sur 📱 🏠 ✕ en portrait et paysage ; non-régression jour de match, menu, match rapide, sauvegardes.
- Réserve (ancienne) : en paysage, un toast peut couvrir le bandeau GPS ~2 s.

## v14.9 — jour de match (vérificateur indépendant, Playwright + Chrome swiftshader, 430×932, UA iPhone)
- Tour 1 : fonctionnalité OK de bout en bout, mais 1 erreur JS (`toastV` après `leave()` en lançant le vrai match depuis la ville, bug déjà présent avant) + 4 fautes de texte (« Arrivée à le stade », textes « bus » en LDC à l'extérieur, onglet Club en mode entraîneur, « de Olympique »). Tout corrigé.
- Tour 2 : **OK**, aucune `pageerror` ni console.error. Scénarios : parcours parfait (appel 10h → réunion → bus → vestiaire → tunnel → simuler, journée 1/34) ; tout rater chez soi (amendes déduites, humeur, presse, onglet 📣 Club) ; bus raté à domicile → arrivée en retard → banc → entrée à la 60e ; humeur < 35 → banc annoncé ; LDC à l'extérieur (✈️ 18h30, hymne) ; vrai match 3D lancé en titulaire et depuis le banc ; carrière entraîneur inchangée ; menu, match rapide, « Ma ville », sauvegardes footcarriere_v2 / fc_vie intactes après rechargement.
- Limite : émulation, pas un vrai iPhone.

## v14.5 — façade STRIDE LAB (jeu lancé, Chrome rendu logiciel)
- Façade affichée, aucune erreur JS (capture avant/après : `docs_facade_stride_avant_apres.jpg`).
- Bouton « Entrer » apparaît devant la porte → clic → `V.inside=true`, pièce `shoes` (intérieur STRIDE LAB) : OK.
- Coût au même point de vue : ancienne façade 131 appels / 283 k triangles ; 1er essai 367 appels (trop) ; après fusion des géométries + 3 silhouettes en vitrine + suppression des 2 lumières : **161 appels / 373 k triangles, 2,1 ms CPU**.
- Limite : testé en émulation, pas sur un vrai téléphone.

## v14.4 — performances (mesurées dans le jeu lancé, Chrome rendu logiciel, même point de vue)
| Lieu | Appels de dessin avant → après | Triangles avant → après | Temps de rendu CPU avant → après |
|---|---|---|---|
| Ville | 549 → 299 | 990 k → 441 k | 7,3 → 4,8 ms |
| STRIDE LAB | 585 → 308 | 3 137 k → 757 k | 19,5 → 5,3 ms |
| Maison Vérane | 507 → 154 | 1 477 k → 530 k | 13,6 → 4,3 ms |
Les images/seconde réelles d'un téléphone ne sont pas mesurables ici (pas de GPU) : ce sont les coûts qui ont été réduits.

## v14.3 — GPS (11 destinations testées dans le jeu lancé)
Départ : devant la maison. Pour chaque destination : tracé calculé, mètres de tracé à l'intérieur d'un bâtiment, arrivée détectée.
- Avant (v14.2) : Concession introuvable ; les 10 autres traversaient 11 à 17 m de bâtiments.
- Après (v14.3) : Stade, Maison, Entraînement, Gare, Aéroport, Concession, Resto, Jet, Chaussures, Maison Vérane, City stade → 0 m dans les bâtiments, arrivée OK pour les 11.

## v14.2 — match 11 contre 11
- v12.7 d'origine (commit c7715b3) lancée à côté de la version actuelle.
- Simulation de 4 minutes de jeu bot contre bot en 11v11 : v12.7 d'origine 0-0, 38 + 34 passes, 23 tacles ; v14.2 « classique » 1-0, 44 + 37 passes, 19 tacles, 0 faute ; v14.2 « règles complètes » 3 fautes, 1 carton jaune. Aucune erreur JavaScript.
- Contrôle humain (clavier) : passe au coup d'envoi, changement de joueur et déplacement identiques à la v12.7.
- Non testé sur téléphone réel.

## v14.0 — 18/12/2026 (Chrome sans écran, rendu logiciel)
- STRIDE LAB : rayons remplis de la nouvelle collection, vue rapprochée d'une paire, achat (289 €) et port : OK.
- MAISON VÉRANE : entrée, mannequins, sacs, montres, vêtements visibles ; vues rapprochées sac / montre / doudoune ; panier de 3 pièces réglé (53 600 €) et rangé dans le dressing : OK.
- Aucune erreur JavaScript bloquante.
- Non testé : vrai téléphone, vrai Mac, performances réelles (le rendu logiciel ne mesure pas les FPS).

## v13.7 — 17/12/2026
- Carrière joueur créée (Ligue 1, OL) → monde ouvert direct, HUD « Lundi 08h00 · 🧊 10h00 ».
- Agenda : prochains matchs J1–J8 corrects, boutons de simulation.
- « Simuler 1 semaine » : lundi → lundi, match J1 simulé, K.day 0 → 1, classement et stats du joueur mis à jour.
- « Aller au prochain rendez-vous » → mardi 09h45 au centre, séance proposée (mini-jeu / simuler).
- Samedi 20h00 → fenêtre « C'est l'heure du match » → « Jouer » ouvre l'écran Avant-match réel (le monde ne se rouvre pas par erreur).
- Aucune erreur JavaScript.
- Non testé : enchaînement complet jusqu'à la fin de saison dans le monde ; Ligue des champions en milieu de semaine.

## v13.6 — 17/12/2026 (Chrome headless + SwiftShader, Playwright)
- Entrée dans STRIDE LAB depuis la ville : OK, magasin chargé, 7 PNJ (Karim caissier, Lina conseillère, 4 clients qui se promènent, 1 client en caisse).
- Rayon crampons → panneau produits → vue rapprochée (chaussure qui tourne, pointures 39–46) : OK.
- Ajouter au panier → caisse → payer : argent 1 000 000 000 → 999 999 711 € (Velox Strike Elite 289 €) : OK.
- « Porter » → `av.shoeId = vx1`, avatar reconstruit avec les nouvelles chaussures : OK.
- Aucune erreur JavaScript (seule erreur : ressource réseau externe bloquée par le bac à sable).
- Non testé : tactile réel sur téléphone, performances sur un vrai mobile, multijoueur.

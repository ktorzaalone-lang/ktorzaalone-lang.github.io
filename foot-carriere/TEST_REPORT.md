# Rapport de tests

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

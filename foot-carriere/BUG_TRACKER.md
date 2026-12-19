# Bugs connus
| # | Bug | Statut |
|---|---|---|
| 1 | Personnages : visage étrange, vêtements « peints » sur le corps | en cours — vrais persos dans STRIDE LAB (v13.8) ; reste : ton joueur, les passants, les joueurs de match |
| 8 | v13.7–13.8 : le monde ramait (sauvegarde + calcul carrière à chaque image) | corrigé v13.9 |
| 9 | Menu : plus d'accès direct aux écrans de carrière ni à la ville | corrigé v13.9 |
| 10 | Carrière joueur 11v11 : on ne contrôlait que son joueur, les coéquipiers jouaient seuls | corrigé v13.9 (choix du contrôle, équipe par défaut) |
| 11 | Vue produit : carré noir sur certaines machines (calque défilant au-dessus du canvas) | corrigé v14.0 |
| 12 | Les vêtements de luxe achetés ne se portent pas encore sur ton joueur | ouvert — nécessite le nouveau modèle du joueur (Blender) |
| 13 | Façade de MAISON VÉRANE = même bâtiment que les autres boutiques | ouvert |
| 14 | « Ma ville » ne marche pas sur le téléphone d'Alone (cause inconnue : non reproduit en simulation mobile) | en cours — v14.1 : 3D chargée automatiquement si la HD était coupée, message d'erreur affiché à l'écran, alerte si mémoire graphique perdue |
| 15 | GPS : concession introuvable (bâtiment supprimé en v13.4) | corrigé v14.3 |
| 16 | GPS : tracé à travers les immeubles | corrigé v14.3 |
| 17 | Match flou sur téléphone (anticrénelage coupé en v13.1) | corrigé v14.3 |
| 18 | Façade de STRIDE LAB = bâtiment générique, vitrines vides | corrigé v14.5 |
| 7 | Nouveaux persos lourds (3–4 Mo chacun, ~20–37 k sommets) | ouvert — LOD et compression des textures à faire |
| 2 | Chaussures du magasin trop simples (2 formes recolorées) | ouvert — nouvelle collection prévue |
| 3 | Les clients de STRIDE LAB n'ont pas d'animation « prendre une chaussure » (seulement marcher/s'arrêter) | ouvert |
| 4 | Intérieurs éclairés aussi par le soleil de la ville (ombres incohérentes) | ouvert |
| 5 | Grande étiquette du nom du joueur gênait la vue en intérieur | corrigé v13.6 (masquée à l'intérieur) |
| 6 | Caméra plongeante à l'entrée du magasin | corrigé v13.6 |
| 20 | Tâche 4 « Stade accessible » (non publiée) : après 3 tours de vérification, 2 défauts restent — (a) dans `sorties.js` `meet()`, la caméra ne se tourne pas vers les amis quand ils arrivent pendant que tu attends (ils sont créés invisibles et `meet()` filtre sur `visible` avant le `frame(0)`) ; (b) après « Entrer ensemble dans le stade », le joueur arrive à la sortie (−14 ; 21) alors que les amis sont en loge à ~47 m. Code gardé dans `docs/wip/stade_tache4.patch` | corrigé v15.2 |
| 21 | Étiquettes de noms (`label()` de ville.js, texture fixe 256×64, police 30 px) : les noms longs sont coupés (« Zachary Athekan », « Nicolás Tagliafic ») — déjà présent en v15.1 | corrigé v15.3 (police réduite si le texte dépasse) |
| 22 | Stade (v15.2) : quand la caméra est côté tribune (sortie/siège en yaw π, loge en yaw 0), l'étiquette du spot passe entre la caméra et le joueur et chevauche la barre de boutons du haut | corrigé v15.3 (étiquette masquée si projetée dans le haut de l'écran) |
| 23 | Tâche 5a « Villa : visite avant achat » (non publiée) : après 3 tours de vérification, 1 seul défaut visuel reste — à l'entrée de la visite, l'étiquette de Claire (agent) tombe sous la minicarte en haut à gauche (portrait), on lit « …aire · agent ». Code gardé dans `docs/wip/immo.js` + `docs/wip/immo_ville.patch` | corrigé v15.4 (caméra d'entrée yaw − 0,25, étiquette à 1,7 m, plus de toast d'accueil sur l'étiquette ; l'agent s'appelle désormais Julien) |
| 24 | Intérieurs (maison, STRIDE LAB, Maison Vérane, stade) vides après avoir quitté puis rouvert « Ma ville » (ou après un match lancé depuis la ville) : `V.inter`/`V.shopG`/`V.luxG`/`V.stadeG` restaient en cache sur l'ancienne scène — ancien | corrigé v15.4 (remis à zéro dans `open()`) |
| 25 | Revente du studio de départ (gratuit) : rapporte 90 % du prix catalogue (162 000 €) ; « Simuler 1 jour » pendant une visite garde la visite le lendemain | ouvert (mineur) |

# Architecture

- `index.html` (~4 150 lignes) : menus, carrière, moteur de match arcade (`arcStep`, `arcAI`, `arcBall`…), couche three.js HD (`hdInit`, `hdRender`…). Ouvre le monde via `villeOpen()` (import dynamique de `ville.js`).
- `ville.js` (module ES) : monde ouvert dans son propre canvas `#ville`. Sauvegarde `localStorage['fc_vie']`.
  - Ville : `buildCity()` (grille 5×5 de lots, instanciation `place()/finalize()`), `CITIES`.
  - Pièces intérieures génériques : `V.room = { id, o (origine), b (limites), cam, cy, spots, solids, name }`. Utilisé par la maison (`enterHome`) et STRIDE LAB (`enterShoeShop`). Collision, caméra et interactions lisent `V.room` → toute nouvelle boutique = une nouvelle pièce, sans toucher au moteur.
  - STRIDE LAB : `SHOE_CAT` (24 produits, marques fictives), `buildShoeShop()` (rayons instanciés, vitrine), `spawnShopPeople()` + `shopPeopleTick()` (vendeur, conseillère, clients), `bayMenu/closeUp/tryBar/checkout/advisor`.
  - Inventaire : `save.items` (`sh:<id>` pour les chaussures), équipement `save.av.shoeId`.
- `3d/*.glb` : décors produits dans Blender par scripts reproductibles (`3d/src/*.py`) : stades, ville, lieux, intérieur maison, `boutiques.glb` (magasin + chaussures).
- Personnages : `3d/joueur_reel.glb` cloné par `SkeletonUtils`, couleurs/maillot par shader.
- `jourdematch.js` (module ES, v14.9) : jour de match (appel du coach, réunion, bus, vestiaire, tunnel, banc, amendes/humeur/presse). `makeMatchDay(ctx)` reçoit les outils de ville.js ; branché dans `dayEvents` (addDay), `checkEvents` (check), `clubSpot`, `trainSpot`, onglet téléphone « Club ». Sauvegarde dans fc_vie : clubRel, msgs, presse, jd, jdLate, jdBench.
- `telephone.js` (module ES, v15.0) : `makePhone(ctx)` — contacts, conversations, appels, invitations, groupes. Sauvegarde fc_vie : `V.save.tel = { conv, groups, inv, pend, ami, unread, mem }`. `tick(auto)` appelé à la fin de `advance()` (réponses différées, rappels). Invitation : `{ id, place, pn, d, t, who[], rep{id:{r:'oui'|'non', at, ok}}, st:'att'|'rappel'|'fini' }`.

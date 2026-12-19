# Alonek27 Football — audit honnête face au cahier des charges (v14.0, 18/12/2026)

Légende : ✅ fait et testé · 🟡 partiel · ❌ pas fait. « Testé » = Chrome sans écran (Playwright, rendu logiciel) avec captures. **Jamais testé sur un vrai téléphone ou un vrai Mac par moi.**

| # | Partie | État | Réalité |
|---|---|---|---|
| 1 | Audit | ✅ | ce fichier |
| 2 | Un seul mode carrière | ✅ | v13.7 : la ville s'ouvre depuis la carrière ; menus « Ma carrière · Menus / Ma ville » |
| 3 | Temps & calendrier | ✅ | horloge, ×1/×10/×60, dormir, simuler 1/3/7 jours, entraînements et matchs datés |
| 4 | Ville complète | 🟡 | une grille de quartiers avec immeubles Blender instanciés, rues, trottoirs, parc ; encore répétitive |
| 5 | Villes reconnaissables | ❌ | 7 villes mais même plan ; seuls le nom, le stade et les couleurs changent |
| 6 | Circulation & habitants | 🟡 | passants qui marchent / discutent / fans ; **pas de voitures qui roulent**, pas de routines |
| 7 | Visages | 🟡 | 6 personnes MakeHuman avec de vrais visages variés (v13.8) ; **ton joueur, les passants et les joueurs de match gardent l'ancien modèle** |
| 8 | Modèles humains de qualité | 🟡 | MPFB/MakeHuman riggés + retarget des animations ; qualité correcte, pas au niveau d'un jeu AAA |
| 9 | Vêtements 3D | 🟡 | vrais vêtements séparés sur les 6 persos et en boutique de luxe ; pas sur ton joueur |
| 10 | Silhouettes & animations | 🟡 | marche/course/attente ; pas de s'asseoir, tourner la tête, prendre un objet |
| 11 | Garde-robe | 🟡 | achats rangés dans le dressing ; **les vêtements achetés ne se portent pas encore** (seules les chaussures changent sur toi) |
| 12 | Sneakers | ✅ v14.0 | 33 modèles, 7 silhouettes modélisées (basse, montante, running, chunky, slip-on, mocassin, crampon), semelles, lacets, languette, œillets, coutures, logos ; crampons = 8 sur 33 |
| 13 | Univers de marques | 🟡 | marques fictives (Strada, Aerion, Velox, Skyward, Nordline, Kaizen, Pulsar, Maison Vérane, Atelier Noir) — pas de licences réelles |
| 14 | Boutiques de mode & luxe | 🟡 | 2 boutiques complètes (STRIDE LAB, MAISON VÉRANE) ; les autres enseignes n'existent pas encore |
| 15 | Magasins visitables | ✅ | 2 magasins : se promener, regarder de près, essayer (chaussures), panier, caisse |
| 16 | Diversité des commerces | 🟡 | les 2 intérieurs sont totalement différents ; les autres commerces sont encore des menus |
| 17–18 | Centre commercial | ❌ | pas commencé |
| 19–21 | Concession, supercars, conduite | 🟡 | 5 voitures simples, conduite + GPS ; pas de showroom visitable, pas de portes ouvrantes |
| 22–24 | Maisons, intérieurs, immobilier | 🟡 | 1 intérieur visitable (maison) ; v15.4 : agence immobilière, visite avec un agent avant achat, prix selon la ville, négociation, revente ; meubles simples ; même maisons dans toutes les villes |
| 25 | Restaurants | ❌ | menus seulement |
| 26 | Célébrité | 🟡 | fans selon popularité, photo ; pas d'autographe ni de sécurité |
| 27 | Relations | 🟡 | rencontres, potes, famille par menus ; v15.1 : sorties entre amis (les invités viennent vraiment au lieu/heure, activités, amitié, lapins) |
| 28 | Vie au club | 🟡 | v15.2 : stade du club ouvert à tout moment (siège à ton nom, loge VIP avec coéquipiers invités, entraînement libre sur la pelouse, modèle existant) · v14.9 : jour de match complet (appel du coach, réunion obligatoire, bus/avion du club, vestiaire, discours, tunnel, banc) + amendes/humeur du coach/presse — en panneaux, sans 3D de vestiaire/tunnel (à faire dans Blender) |
| 29–30 | Carrière & entraînements | 🟡 | carrière existante + entraînement mini-jeu ; exercices variés à faire |
| 31 | Matchs 11v11 / 5v5 | ✅ | jouables, contrôle de toute l'équipe (v13.9) |
| 32 | Agent & transferts | 🟡 | mercato, offres, presse existants |
| 33 | Équipe de France / Coupe du monde | 🟡 | mode Coupe du Monde séparé ; pas dans le calendrier de carrière |
| 34 | Argent & patrimoine | ✅ | 1 Md € + salaire, banque dans le téléphone |
| 35 | Téléphone | 🟡 | v15.0 : messagerie persistante, contacts (vrais coéquipiers, coach, agent, potes), appels, invitations lieu/heure/participants avec réponses selon emploi du temps et personnalité, groupes, mémoire ; v15.1 : les invités viennent vraiment (sorties) |
| 36–37 | Carte du monde, trains, avions | 🟡 | 7 villes, jet pilotable ; voyages = écran de transition |
| 38 | GPS, météo, ambiance | 🟡 | GPS + jour/nuit progressif ; pas de pluie ni de sons d'ambiance |
| 39 | Interface & optimisation | 🟡 | instanciation, textures compressées, cache ; pas de LOD des personnages |
| 40 | Tests | 🟡 | voir TEST_REPORT.md |

## Blocage actuel
Les personnages se fabriquent dans **le Blender du Mac d'Alone** (MPFB). Pendant cette session, le Mac n'était plus joignable et le contrôle de l'ordinateur n'était plus disponible : impossible de générer le personnage du joueur, de nouveaux visages ou de nouveaux vêtements. Tout le travail v14.0 a donc été modélisé directement dans le code du jeu (chaussures, sacs, montres, boutique de luxe).

# Alonek27 Football — état réel du projet (v13.7, 17/12/2026)

Règle : ce fichier ne décrit que ce qui existe et a été testé. « Testé » = vérifié dans Chrome (Playwright + SwiftShader) avec captures d'écran.

## Ce qui fonctionne
| Domaine | État | Testé |
|---|---|---|
| Moteur de match arcade (5/7/11, IA, fautes, cartons, arbitres, temps additionnel, penaltys) | ✅ | simulations bot contre bot |
| Couche 3D HD (stades, foule, maillots réels projetés, gardiens) | ✅ | captures |
| Monde ouvert `ville.js` : 7 villes, rues, trafic garé, PNJ passants + fans | ✅ base | captures |
| Maison intérieure (canapé, télé, cuisine, lit, dressing) | ✅ | captures |
| **Magasin de chaussures STRIDE LAB (boutique de référence)** | ✅ nouveau | parcours complet testé : entrer → rayon → regarder → panier → caisse → payer → porter |
| Voitures (concession menu, conduite, GPS, mini-carte) | ✅ base | captures |
| Jet privé pilotable, voyages train/avion (écran de transition) | ✅ base | captures |
| Argent : départ 1 Md € + salaire, dépenses réelles | ✅ | sauvegarde vérifiée |
| **Carrière unique + calendrier commun** (horloge, accélération, dormir, simuler 1/3/7 jours, matchs datés jouables ou simulés, entraînements) | ✅ nouveau | testé : semaine simulée → match compté (classement, stats joueur) ; jour de match → « Jouer » ouvre l'avant-match réel |
| Multijoueur ville (présence Supabase, invitations, duel) | ✅ base | réseau non testable ici (hors ligne) |

## Ce qui n'existe PAS encore (honnêtement)
- Matchs à l'extérieur : pas encore de vrai déplacement (train/avion avec l'équipe) — le match se lance depuis n'importe où.
- Rendez-vous perso (dîner, agent) : seulement des rappels, pas encore de vraie scène.
- Autres boutiques (maillots, téléphones, immobilier) : encore des menus, pas d'intérieurs propres.
- Concession en showroom 3D, restaurants assis, villas détaillées par ville, centre commercial : non faits.
- Personnages : un seul modèle de base (joueur_reel.glb) recoloré. Pas de vrais vêtements 3D séparés, pas de diversité de visages.
- Chaussures : 2 modèles 3D génériques (basket, crampon) recolorés → à remplacer par une vraie collection.
- Sons d'ambiance, météo, horaires d'ouverture détaillés (seulement jour/nuit), trafic roulant : non faits.

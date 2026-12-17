# Alonek27 Football — état réel du projet (v13.6, 17/12/2026)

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
| Multijoueur ville (présence Supabase, invitations, duel) | ✅ base | réseau non testable ici (hors ligne) |

## Ce qui n'existe PAS encore (honnêtement)
- Carrière et « Ma vie » ne sont **pas encore fusionnées** en un seul mode avec calendrier commun (priorité n°1).
- Temps continu (heures qui passent, accélération, simulation de plusieurs jours) : non fait — il y a seulement des créneaux (matin/après-midi/soir).
- Autres boutiques (maillots, téléphones, immobilier) : encore des menus, pas d'intérieurs propres.
- Concession en showroom 3D, restaurants assis, villas détaillées par ville, centre commercial : non faits.
- Personnages : un seul modèle de base (joueur_reel.glb) recoloré. Pas de vrais vêtements 3D séparés, pas de diversité de visages.
- Chaussures : 2 modèles 3D génériques (basket, crampon) recolorés → à remplacer par une vraie collection.
- Sons d'ambiance, météo, horaires d'ouverture détaillés (seulement jour/nuit), trafic roulant : non faits.

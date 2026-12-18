# Journal des agents — où on en est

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

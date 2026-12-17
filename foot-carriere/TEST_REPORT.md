# Rapport de tests

## v13.6 — 17/12/2026 (Chrome headless + SwiftShader, Playwright)
- Entrée dans STRIDE LAB depuis la ville : OK, magasin chargé, 7 PNJ (Karim caissier, Lina conseillère, 4 clients qui se promènent, 1 client en caisse).
- Rayon crampons → panneau produits → vue rapprochée (chaussure qui tourne, pointures 39–46) : OK.
- Ajouter au panier → caisse → payer : argent 1 000 000 000 → 999 999 711 € (Velox Strike Elite 289 €) : OK.
- « Porter » → `av.shoeId = vx1`, avatar reconstruit avec les nouvelles chaussures : OK.
- Aucune erreur JavaScript (seule erreur : ressource réseau externe bloquée par le bac à sable).
- Non testé : tactile réel sur téléphone, performances sur un vrai mobile, multijoueur.

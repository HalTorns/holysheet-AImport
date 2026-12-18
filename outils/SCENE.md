# Préparer une scène

Consignes pour Claude Code sur Hal-PC. Le résultat est un fichier `.holysheet.json` que l'utilisateur importe lui-même dans Foundry. Réponds en français et ne pose de question que si tu es bloqué.

Dossier de travail : `D:\VibeDev\foundry-scenes\<nom sans accents>-<AAAAMMJJ-HHMM>\`.

1. **Fiche** → `fiche.json`. `kind` vaut `battlemap` ou `illustration`. Seule une battlemap a `columns` et `rows`.
   ```json
   { "type": "scene", "kind": "battlemap", "name": "Chapelle du marais", "columns": 24, "rows": 16 }
   ```
   Une case fait 1 m. Choisis selon le lieu, toujours en proportion 3:2 : 18×12 (petite pièce), 24×16 (par défaut), 30×20 ou 36×24 (grand lieu). En hauteur : 16×24.
2. **Image** → `illustration.png`, 1536×1024 (1024×1536 en hauteur), pleine, sans transparence, sans texte ni cadre. Peinture fantasy, sauf demande contraire. Si l'utilisateur donne un exemple, passe-le en référence (`-i`) et dis dans la consigne ce qu'il faut en reprendre : le style, le lieu ou la disposition, selon sa description.
   - **Battlemap** : plan strictement vertical, comme un plan d'architecte peint, lumière égale. Écris dans la consigne : « True orthographic plan view. Walls show only their flat top surface: no wall faces, no windows or doors seen from the front, no tilt. Trees show only their canopy. » Refais l'image si la face des murs est visible. Donne le nombre de cases et l'échelle (une porte fait une à deux cases). Aucune grille ni quadrillage dessiné (celle de Foundry est invisible), pas de personnage ni de créature.
   - **Illustration** : vue à hauteur d'homme, composition large, premier plan dégagé pour les personnages de Theater, sans personnage principal.
3. **Fichier** : voir [IMAGES.md](IMAGES.md), « Terminer ».

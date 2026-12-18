# Préparer un personnage

Consignes pour Claude Code sur Hal-PC. Le résultat est un fichier `.holysheet.json` que l'utilisateur importe lui-même dans Foundry. Réponds en français et ne pose de question que si tu es bloqué.

Dossier de travail : `D:\VibeDev\foundry-actors\<nom sans accents>-<AAAAMMJJ-HHMM>\`.

1. **Fiche** → `fiche.json`, en texte brut, sans HTML. `kind` vaut `npc` ou `character`. Les PV, aptitudes et compétences ne sont pas dans le fichier : Foundry met les valeurs par défaut du monde.
   ```json
   { "type": "actor", "kind": "npc", "name": "Élia", "description": "Herboriste bourrue.\n\nVit en lisière des marais." }
   ```
2. **Illustration** → `illustration.png`.
   - À générer : portrait 1024×1536, un seul personnage en pied, entier dans le cadre, fond transparent, sans texte ni cadre. Illustration fantasy peinte, sauf demande contraire.
   - Fichier fourni : en faire une copie sous ce nom, sans le redessiner.
3. **Token** → `token.png`.
   - Rond : regarde l'illustration, estime le centre de la tête et sa hauteur (cheveux compris) en % de l'image, puis lance la commande ci-dessous. Vérifie le résultat et recadre si le visage est coupé.
     `powershell -NoProfile -ExecutionPolicy Bypass -File D:/VibeDev/holysheet-AImport/outils/token-rond.ps1 -Source <illustration.png> -Cible <token.png> -X 50 -Y 10 -Tete 18`
   - Vu de haut : à générer avec l'illustration en référence. Vue strictement du dessus (sommet du crâne, épaules, mains et objets visibles), tourné vers le bas de l'image, même tenue et même style, carré, fond transparent, sans sol ni anneau.
   - Fichier fourni : en faire une copie sous ce nom.
4. **Theater**, si demandé. Suis `D:\VibeDev\holysheet-theater-assets\PROMPT-EXPRESSIONS.md`, étapes 1 (visage) et 2 (corps), seulement pour les expressions demandées, `neutral` compris. Visages dans `faces/<id>.png`, corps dans `body/<id>.png`. Seuls les corps vont dans le fichier. Une génération par image, trois à la fois au plus, sans archive zip.
5. **Fichier** : voir [IMAGES.md](IMAGES.md), « Terminer ».

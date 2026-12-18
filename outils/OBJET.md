# Préparer un objet

Consignes pour Claude Code sur Hal-PC. Le résultat est un fichier `.holysheet.json` que l'utilisateur importe lui-même dans Foundry. Réponds en français et ne pose de question que si tu es bloqué.

Dossier de travail : `D:\VibeDev\foundry-items\<nom sans accents>-<AAAAMMJJ-HHMM>\`.

1. **Fiche** → `fiche.json`, en texte brut, sans HTML. Seuls `type` et `name` sont obligatoires ; laisse de côté ce que l'utilisateur n'a pas donné.
   ```json
   { "type": "item", "name": "Fiole de mousse", "description": "Rend un peu de souffle.", "category": "Potion", "quantity": 3, "price": { "Or": 2, "Argent": 5 }, "equipable": false, "armor": 0 }
   ```
   - `category` et les monnaies de `price` sont les noms affichés dans le monde. Dracofungus v2 : Or, Argent, Cuivre, Étain. Catégories par défaut : Armes, Armure, Bijou, Consommable, Documents, Divers, Ingredient et Materiau, Munition, Potion, Vetement, Invocation et pet.
   - Les nombres sont entiers.
2. **Image** → `illustration.png`.
   - À générer : carré 1024×1024, l'objet seul, centré, entier dans le cadre, fond transparent, sans texte ni cadre. Illustration fantasy peinte, sauf demande contraire.
   - Fichier fourni : en faire une copie sous ce nom.
3. **Fichier** : voir [IMAGES.md](IMAGES.md), « Terminer ».

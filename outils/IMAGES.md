# Images et fichier final

## Générer une image

Écris la consigne en anglais dans un fichier `consigne-<image>.txt` : utiliser l'outil d'image une seule fois et enregistrer le résultat sous le nom voulu. Depuis le dossier de travail, en Bash et en arrière-plan (une à trois minutes par image) :

```bash
codex exec -i reference.png -m gpt-6.3-astra -c model_reasoning_effort=medium -s workspace-write --skip-git-repo-check - < consigne-token.txt
```

Retire `-i reference.png` s'il n'y a pas de référence. Regarde chaque image et refais-la une fois si elle ne correspond pas. Si elle échoue encore, dis-le et continue sans elle.

## Terminer

```bash
node D:/VibeDev/holysheet-AImport/outils/creer-fichier.mjs <dossier de travail>
```

La commande vérifie la fiche, convertit les images en WebP et écrit `<nom>.holysheet.json` dans le dossier. Donne ce fichier à l'utilisateur (avec `SendUserFile` s'il existe, sinon son chemin complet), montre les images, et rappelle : dans Foundry, onglet Acteurs, Objets ou Scènes, « Importer une création IA ».

Pour une retouche, refais seulement ce qui change et relance la commande. L'import crée toujours une nouvelle fiche : si l'ancienne version est déjà dans Foundry, dis à l'utilisateur de la supprimer.

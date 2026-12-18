# HolySheet AImport

Module Foundry VTT v14 pour le système HolySheet. Il importe un personnage ou un objet préparé par une IA, images comprises, depuis un seul fichier `.holysheet.json`.

## Importer

1. Onglet **Acteurs** ou **Objets**, en MJ : **Importer une création IA**.
2. Choisir le fichier et vérifier l'aperçu.
3. **Importer** : les images sont envoyées dans `worlds/<monde>/holysheet-aimport/`, puis la fiche est créée dans le dossier « Imports IA », avec son token et son jeu d'expressions HolySheet Theater si ce module est actif.

L'import crée toujours une nouvelle fiche : il ne modifie et ne remplace jamais rien.

## Format du fichier

```json
{
  "format": "holysheet-aimport", "version": 1,
  "type": "actor", "kind": "npc", "name": "Élia", "description": "Texte brut",
  "image": "data:image/webp;base64,…", "token": "data:image/webp;base64,…",
  "theater": { "neutral": "data:image/webp;base64,…" }
}
```

Un objet a `"type": "item"` et, au choix, `category`, `quantity`, `price` (`{ "Or": 2 }`), `equipable`, `armor` et `image`. Les catégories et les monnaies sont reconnues par leur nom affiché dans le monde.

## Fabriquer un fichier

Le dossier `outils/` contient les consignes et les formulaires des commandes Claude Code `/actor` et `/objet`, et `creer-fichier.mjs`, qui assemble la fiche et les images (`npm install` une fois).

Tests : `npm test`.

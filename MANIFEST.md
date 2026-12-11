> Ce fichier est tenu par l'IA. On ne le modifie pas à la main : on demande le changement à Claude dans le harnais.

# Manifest du harnais

Ce que ce harnais est, les outils qu'il touche avec les droits qu'il se donne, et ce qu'il ne fait jamais. Les titres et les colonnes sont fixes : les contrôles du harnais les lisent, et une retouche à la main est signalée.

## Identité

L'identifiant est aussi le nom du plugin.

| Champ | Valeur |
|---|---|
| Identifiant | hyperbd |
| Nom | HyperBD |
| Version | 0.18.0 |
| Langue | fr |

## Outils

Les outils que le harnais touche, le droit qu'il se donne sur chacun et par où il passe. Un outil en lecture n'est jamais écrit : les hôtes et les commandes gardés sont ce que le garde-fou du plafond surveille. Un accès par le coffre nomme son item, jamais sa valeur.

| Outil | Droit | Voie | Accès | Item du coffre | Hôtes gardés | Commandes gardées |
|---|---|---|---|---|---|---|
| connecteur-studio | ecriture | mcp | compte | - | - | - |
| github | lecture | api | compte | - | - | update-hyperbd.mjs |
| studio-entremondes | ecriture | api | compte | - | app.studio-entremondes.fr, *.r2.cloudflarestorage.com | studio.mjs, bd-lint.mjs |

## Interdits

Ce que le harnais ne fait jamais, même si un accès le permettait. Chaque ligne a son garde-fou.

| Interdit | Hook | Cible | Motif | Réponse |
|---|---|---|---|---|
| Retirer une planche de l'album | guard-forbidden | commande | `\bnode\b[^;&\|\n]*\sdrop-planche\b` | demander |
| Se connecter à un autre hôte que l'atelier | guard-forbidden | commande | `\bnode\b[^;&\|\n]*\sconnect\b[^;&\|\n]*\s--autre-hote\b` | demander |
| Retirer une langue de l'album | guard-forbidden | commande | `\bnode\b[^;&\|\n]*\sdrop-locale\b` | demander |
| Toucher au fichier d'accès à l'atelier sans passer par la connexion | guard-forbidden | chemin | `\.hyperbd[\\/]+acces\.json` | demander |

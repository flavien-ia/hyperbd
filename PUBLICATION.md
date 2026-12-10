# Fiche de publication du harnais HyperBD

Cette fiche reste chez l'auteur du harnais : elle n'est jamais livrée dans l'archive. Elle dit où vont les archives et ce qui se fait après chaque publication. Elle est tenue par un script : on ne la modifie pas à la main.

## Archives

Dossier : ~/Dropbox/Travail/ENTREMONDES/HYPERBD/PLUGIN

## Contrôle propre au harnais

Script : node scripts/verifier.mjs

## Construction de l'archive

Script : node scripts/empaqueter.mjs --out <archive>

## Avant de pousser

1. Vérifier que le commit et l'étiquette de la version sont signés, avant tout envoi : git verify-commit HEAD && git verify-tag v<version> (un échec : ne rien pousser, la clé de signature manque)
2. Signer l'archive avec la clé de publication que tient l'agent SSH de Windows, et la vérifier contre la clé embarquée : node scripts/publication/signer.mjs --zip <archive> --cle ~/.ssh/hypervibe-signing.pub (un échec arrête la publication)
3. Construire les archives de Codex, OpenCode, Antigravity et Mistral Vibe à partir de l'archive signée : node scripts/publication/ports.mjs --zip <archive> --out <dossier des archives> --moteur C:/DEV/claude-plugin-port (ok: true, quatre archives, aucun avertissement)
4. Signer ces quatre archives avec la même clé : node scripts/publication/signer.mjs --zip <archive> --ports --cle ~/.ssh/hypervibe-signing.pub

## Après chaque publication

1. Créer la release GitHub de la version, avec ses dix fichiers et l'empreinte dans ses notes : node scripts/publication/release.mjs --archive <archive> (l'étiquette doit être poussée)
2. Publier la version sur l'atelier, qui retélécharge l'archive et recalcule son empreinte : node scripts/publication/atelier.mjs --archive <archive> --env C:/DEV/app-studio-entremondes/.env
3. Contrôler ce que GitHub et l'atelier servent vraiment (étiquette, dix fichiers, signatures, empreinte annoncée) : node scripts/publication/controler.mjs --archive <archive>
4. Poser la version publiée sur ce poste, puis vérifier que les trois états concordent : node C:/DEV/HYPERVIBE/harness-creator/scripts/local.mjs put --zip <archive> ; node C:/DEV/HYPERVIBE/tests/commun/etats/etats.mjs --frais --harnais hyperbd --lisible

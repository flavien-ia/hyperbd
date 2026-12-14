# /update-hyperbd

Met le plugin HyperBD à jour vers la dernière version publiée, après avoir vérifié que ce qu'elle télécharge est bien ce que l'auteur a publié.

## Quand l'utiliser

Quand tu veux savoir si ton plugin est à jour, ou le mettre à jour. Tu peux aussi dire « mets à jour HyperBD » ou « y a-t-il une nouvelle version ? ».

HyperBD s'installe de deux façons, et une seule des deux a besoin de cette commande :

- **Téléversé à la main dans Claude Desktop** (l'archive de la page de documentation) : personne ne te prévient qu'une version est sortie. C'est le cas pour lequel cette commande existe.
- **Suivi par Claude Code** (installé depuis sa liste de plugins, en ligne de commande) : Claude Code tient le plugin à jour lui-même. Ici, Claude t'indique seulement la commande à taper dans Claude Code, et s'arrête. Remplacer les fichiers dans le dos de Claude Code le mettrait en désaccord avec ce qu'il croit avoir installé.

Tu n'as pas à savoir dans quel cas tu es : Claude le lit, il ne le devine pas.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Vérifier** : Claude regarde comment ton plugin a été installé et s'il existe une version plus récente. Quatre issues :
   - l'atelier ne répond pas : Claude te dit de réessayer un peu plus tard, et s'arrête ;
   - ton plugin est suivi par Claude Code : Claude te donne les deux versions (la tienne et la publiée) et la commande à taper dans Claude Code, puis s'arrête. Rien n'est téléchargé ;
   - ton plugin est déjà à jour : Claude te le dit, avec le numéro de ta version, et s'arrête ;
   - une nouvelle version existe et ton plugin a été téléversé à la main : Claude t'annonce son numéro et celui de la tienne, et te demande s'il la télécharge et l'installe. Il attend ton oui.

2. **Télécharger** : l'archive est téléchargée, puis vérifiée toute seule, en deux temps.

   D'abord la signature. Elle est publiée avec l'archive, et vérifiée avec la clé de publication que porte la version d'HyperBD déjà installée chez toi, avant même d'ouvrir l'archive. En cas de refus, rien n'est gardé et rien n'est installé :
   - cette version n'a pas de signature publiée (publication en cours, ou archive qui n'est pas celle d'HyperBD) : Claude te dit de réessayer plus tard ;
   - la signature ne correspond pas à l'archive, ou n'a pas été faite par la clé de publication d'HyperBD : c'est le signe d'une archive qui n'est pas celle de l'auteur. Claude te le dit, et ne te proposera jamais de l'installer autrement ;
   - ton ordinateur n'a pas l'outil qui vérifie les signatures, ou en a une version trop ancienne : Claude te dit comment l'installer selon ton système, et te propose de relancer la mise à jour ensuite. Il ne l'installe pas lui-même sans ton oui ;
   - la clé de vérification manque dans ta version installée : Claude te dit de réinstaller le plugin depuis la page de téléchargement.

   Ensuite l'empreinte. Elle est calculée sur ce qui a été reçu, puis confirmée par la page de cette version sur GitHub, en plus de celle que l'atelier publie. L'archive n'est acceptée que si GitHub confirme et qu'aucune source ne dit autre chose. Sinon, rien n'est installé :
   - le téléchargement ne correspond pas à ce qui a été publié, ou les sources publiées ne s'accordent pas : Claude te le dit, et tu peux comparer toi-même l'empreinte sur la page de la version sur GitHub. Il ne retente pas à l'aveugle ;
   - GitHub n'a pas pu confirmer (injoignable, ou aucune empreinte publiée pour cette version) : Claude te dit que l'archive n'a pas pu être vérifiée, et te propose de réessayer plus tard ou de comparer l'empreinte à la main.

   Aucune de ces vérifications ne se contourne, même si tu le demandes : Claude n'installe jamais une archive non vérifiée.

   Enfin, Claude compare la version téléchargée à celle qu'il t'a annoncée. Si elles diffèrent (une version sortie entre-temps, par exemple), il te le dit et te propose de réessayer plus tard, plutôt que d'installer une version que tu n'as pas acceptée.

3. **Installer** : la signature et l'empreinte sont revérifiées sur le fichier lui-même. L'archive est déballée à part, sous un plafond de taille, chaque fichier est contrôlé, et Claude s'assure qu'elle contient un plugin complet avant de toucher à l'installation en place. Alors seulement l'ancienne version est écartée et la nouvelle mise à sa place. Si quoi que ce soit échoue, la version précédente est remise d'elle-même : Claude te rapporte ce qui s'est passé et s'arrête.

4. **Conclure** : Claude t'annonce que la mise à jour est installée, avec son numéro, et te demande de taper `/reload-plugins` pour charger la nouvelle version dans la conversation (si la commande n'est pas reconnue, de fermer et rouvrir Claude Code). Puis, selon ton installation :
   - si l'ancienne version a pu être gardée de côté, Claude te le dit : quand tu auras vérifié que tout marche, tu peux lui demander de la supprimer. S'il reste aussi une ancienne version gardée lors d'une mise à jour antérieure, et que le plugin en place fonctionne, il te propose de la supprimer ;
   - si elle n'a pas pu être gardée, Claude ne te promet aucune sauvegarde et n'en parle que si tu le demandes : Claude Desktop efface en quelques minutes ce qu'il ne connaît pas à côté de ses plugins téléversés, la sauvegarde comprise. Elle n'a servi qu'à revenir en arrière si l'échange avait échoué ;
   - sous Claude Desktop, Claude te prévient que l'écran Plugins continuera d'afficher l'ancien numéro, et que c'est normal : la version qui tourne est bien la nouvelle.

## Ce que ça crée pour vous

- La nouvelle version d'HyperBD, à la place de l'ancienne
- Selon ton installation, l'ancienne version gardée de côté jusqu'à ce que tu demandes de la supprimer

Ce qui n'est pas fait :

- Si ton plugin est suivi par Claude Code, rien n'est téléchargé ni remplacé : tu tapes toi-même la commande que Claude t'indique
- Si une vérification échoue, rien n'est installé
- Une conversation déjà ouverte garde l'ancienne version tant que tu n'y as pas tapé `/reload-plugins`, ou fermé et rouvert Claude Code
- Le numéro affiché dans l'écran Plugins de Claude Desktop ne change pas

## Prérequis

- Node.js, en version 18 ou plus
- L'atelier et GitHub joignables au moment de la mise à jour
- Sur ton ordinateur, l'outil qui vérifie les signatures, dans une version assez récente (Claude te dit comment l'installer s'il manque)

Ni compte ni clé : le plugin est open source, la version publiée se lit sur l'atelier et l'archive se télécharge sans jeton.

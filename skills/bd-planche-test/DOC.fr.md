# /bd-planche-test

Fabrique une première vraie planche, sur une vraie scène de ton récit, pour prouver que toute la chaîne tient : la direction artistique, les personnages, les décors, la génération des cases puis de la planche, le lettrage.

## Quand l'utiliser

Après le scénario signé, quand ta direction artistique, tes personnages et tes décors sont en place, et avant de produire l'album : le pilote d'album (`/bd-album`) attend cette planche, validée, pour commencer. Tu peux aussi le demander avec tes mots : « la planche test », « on essaie une planche ».

Une jolie illustration ne prouve rien : la planche test se fait sur un vrai script, dans une vraie scène, et elle peut devenir la vraie planche de cette scène. Rien n'est perdu.

Ce que tu peux préciser en la lançant :

- **Le projet** : l'album concerné.
- **La scène** (`--scene`) : celle sur laquelle faire la planche test. Sans elle, Claude prend la scène étalon de la direction artistique (le journal la nomme), et à défaut te propose une scène courte et représentative (deux personnages principaux, un décor récurrent, de l'action et du dialogue).
- **Le mode automatique** (`--auto`) : Claude valide lui-même la planche si le regard du juge la valide, et te le dit. Il arrête lui-même la mise en page et les traitements du lettrage s'ils étaient encore à trancher, et le note au journal. Il ne te pose pas non plus la question de la qualité des images : il applique celle que le journal a retenue, sinon les réglages par défaut, et te le dit.

## Comment ça se passe

1. **Les vérifications avant de partir** : Claude regarde qu'un accès à l'atelier est enregistré (sinon il t'envoie vers `/start-hyperbd` et s'arrête), que la bible graphique existe, qu'il y a une scène validée, et que chaque personnage et chaque décor que la scène montre a ses images de référence étoilées et son texte de rappel (sa description en quelques mots précis). S'il manque quelque chose, il ne part pas : il te dit quoi, et te renvoie vers `/bd-da`, `/bd-scenario`, `/bd-perso` ou `/bd-decors`.
2. **La mise en page** : c'est ici qu'elle s'arrête pour la première fois. La planche test prouve que tout tient sur une vraie scène : un choix de mise en page s'y voit en image, au moment où le changer coûte le moins. Si la bible graphique l'a déjà arrêtée, elle fait foi. Si elle la dit « à trancher », Claude l'arrête avec toi avant de composer le gabarit (les cases par planche, ce qui autorise une pleine page, ce qui ne doit pas se répéter, la place réservée au lettrage, l'effet de mise en page signature), l'écrit dans la bible graphique, sans toucher au reste, et le note au journal.
3. **La planche** : Claude crée une planche réelle dans ton projet, rattachée à la scène. Il écrit son gabarit de double page (la place et la taille de chaque case, ses personnages, son décor) et un court script de 4 à 6 cases. On teste la fabrication, pas l'écriture.
4. **La qualité des images** : si c'est la première génération du projet, Claude t'annonce les réglages et te demande s'ils te conviennent, puis le note au journal. Par défaut, les cases sont en qualité moyenne et la planche entière en haute définition. Le coût est toujours annoncé avant d'être dépensé. En mode guidé, Claude annonce l'estimation et attend ton oui avant la première génération payante ; en mode automatique, il l'annonce et continue (aucun budget n'est demandé ici : il n'y a qu'une planche).
5. **La génération** : comme en production, des cases à la planche. Chaque case est dessinée seule et retenue, puis la planche entière est générée à partir de ses cases.
6. **Le regard** : un juge examine l'image, avec le script demandé comme référence : c'est la fidélité au script qui se joue ici.
7. **Ta décision** : Claude te présente l'image. Si tu l'acceptes, l'image est validée d'abord. Ensuite seulement vient le lettrage : il naît du script. Avant de poser les bulles, Claude arrête avec toi ce que la bible graphique dit encore « à trancher » pour le lettrage (le traitement des récitatifs et des cartouches, celui des cris et des onomatopées) et l'y écrit. Les bulles sont mises à leur place comme le fait `/bd-lettrage`, puis il est validé à son tour : en mode guidé, Claude te montre la planche lettrée et attend ton oui avant de le valider.
8. **Le bilan** : le coût réel, ventilé (les cases, la planche), et l'estimation pour l'album entier. Claude note au journal ce qui a été prouvé et ce qui reste fragile, puis t'annonce la suite : les voix (`/bd-voix`), puis le pilote d'album (`/bd-album`).

Si la planche test échoue, ce n'est pas un échec de l'étape : c'est exactement ce à quoi elle sert. Claude te dit ce qui a cassé, et où : la direction artistique, une variante, le script, la mise en page, ou la chaîne de fabrication. Si l'essai montre qu'un choix de mise en page ou de lettrage ne marche pas, il se corrige ici, dans la bible graphique, avant l'album.

Si le fournisseur d'images refuse une génération, Claude applique la conduite commune du harnais pour les refus.

## Ce que ça crée pour vous

- Une vraie planche dans ton projet, rattachée à sa scène, avec son gabarit et son court script
- Les images de ses cases et l'image de la planche entière
- Si tu acceptes la planche : son image validée, puis son lettrage né du script, mis en place et validé
- Dans la bible graphique : la mise en page, le traitement des récitatifs et des cartouches, celui des cris et des onomatopées, s'ils y étaient encore à trancher
- Au journal : ce qui a été prouvé, ce qui reste fragile, et la qualité des images retenue si c'était la première génération du projet
- Le coût réel de la planche et une estimation pour l'album entier

Ce qui n'est pas fait : la bible de voix (`/bd-voix`) et la production de l'album (`/bd-album`). Les références qui manquent à un personnage ou à un décor ne sont pas créées ici.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur, et une clé d'images configurée dans l'atelier
- Un scénario signé, avec au moins une scène validée
- Une bible graphique
- Pour chaque personnage et chaque décor que la scène montre : la variante avec ses images de référence étoilées et son texte de rappel

# /bd-couverture

Fait la couverture et la quatrième de couverture de ton album, en pages séparées ou en couverture à plat pour un album cartonné : trois concepts d'affiche jugés en vignette, la page produite, puis le titre, le dos et les mentions posés dans le lettrage.

## Quand l'utiliser

Quand l'album a sa direction artistique et ses personnages dessinés, et que tu veux sa couverture, sa quatrième, ou les deux. Tu peux aussi le demander avec tes mots : « la couverture », « la quatrième », « l'affiche de l'album ».

Une couverture n'est pas une planche. Elle ne raconte pas, elle promet : en une seconde, à la taille d'une vignette, elle doit dire le genre, le ton, et donner envie d'ouvrir. Elle se juge donc en petit, et son titre ne se dessine jamais dans l'image : il se pose ensuite, dans la police de l'album, là où l'image lui a laissé la place.

Ce que tu peux préciser en la lançant :

- **Le projet** : l'album concerné.
- **La quatrième seule** (`--quatrieme-seule`) : une fois les vérifications de départ faites, Claude passe directement à la quatrième de couverture, sans refaire la couverture. Sur une couverture à plat, la quatrième est déjà dans l'image : il ne reste que son texte à poser.
- **Le budget** (`--budget`) : en dollars, un plafond de dépense, pas une estimation. Il ne se dépasse pas, même d'une image ; l'atteindre arrête le travail et rend le bilan de ce qui a été fait. En mode automatique, il vaut accord et plafond : Claude ne te pose pas de question à chaque image.
- **Le mode automatique** (`--auto`) : Claude choisit lui-même, d'après les verdicts du juge, aux moments où il te demanderait de trancher. Dans ce mode, le budget est obligatoire.

## Comment ça se passe

1. **Les vérifications avant de partir** : un accès à l'atelier est enregistré (sinon Claude t'envoie vers `/start-hyperbd` et s'arrête) ; la bible graphique existe et le style est verrouillé (sinon `/bd-da`) ; le héros, ou les figures que la couverture montrera, a ses variantes dessinées et ses images de référence étoilées (sinon `/bd-perso`) ; le budget est connu. En mode guidé, Claude annonce le coût estimé et attend ton oui avant la première génération payante. S'il manque une condition, il s'arrête et te dit laquelle.
2. **La forme de la couverture** : elle dépend de la reliure, que le brief donne.
   - Album cartonné : une couverture à plat, c'est-à-dire la quatrième (à gauche), le dos (une bande étroite au milieu, à sa vraie largeur) et la première (à droite), d'un seul tenant, comme l'imprimeur l'attend. La largeur du dos dépend du nombre de pages et du papier : c'est l'imprimeur qui la donne. Sans elle, l'atelier part de 12 mm (un album cartonné d'une soixantaine de pages), et elle se corrige quand il l'aura dite.
   - Album broché, ou rien de décidé : deux pages séparées, la couverture toujours en tête et la quatrième toujours en fin, chacune en A4 portrait. Si l'imprimeur demande malgré tout une couverture à plat pour un broché, c'est la même, sans rembord.

   Si le brief ne dit rien, Claude te le demande en mode guidé. En mode automatique, il prend deux pages séparées et te le dit.
3. **S'il existe déjà une couverture ou une quatrième** : Claude ne la refait pas en silence. Il te dit ce qu'elle est et te demande s'il s'agit de la reprendre (on regénère sur la même page) ou de repartir de zéro (l'ancienne va à la corbeille et une neuve est créée : l'atelier n'en accepte qu'une).
4. **La promesse** : Claude lit la bible et le pitch de l'album, puis écrit en cinq lignes ce que la couverture promet : à qui s'adresse l'album, ce qu'il est (son genre, son ton), ce que la couverture doit faire sentir. Trois choix sont arrêtés, avec toi en mode guidé : le titre tel qu'il s'imprimera (le titre de travail du projet, sauf décision contraire), la ligne d'auteur, et la figure (le héros dans une variante précise, ou une figure du monde si l'album n'a pas de héros unique). Un concept qui ne sert pas cette promesse est écarté, même s'il est beau.
5. **Trois concepts d'affiche** : franchement contrastés, parce qu'une couverture se choisit entre des intentions, pas entre des nuances. Une figure (le héros en gros plan, un regard, une posture), une situation (le héros dans son monde, une tension lisible), un signe (un objet, un motif, une forme qui condense l'album). Chaque concept porte sur la première de couverture, même pour une couverture à plat, et réserve une zone calme dans le tiers supérieur pour le titre, sans aucun texte dans l'image. Avant de lancer, Claude annonce le nombre d'images, le coût estimé et le total. Les concepts sont générés en petit et en qualité basse, dans le laboratoire de l'atelier (ses images d'essai, hors de toute planche) : on juge une intention, pas un rendu.
6. **Le jugement en vignette** : un juge des couvertures regarde chaque concept en aveugle, à la taille d'une vignette : l'accroche, la promesse, la place du titre. Claude te restitue, pour chacun, ce que le juge a vu en vignette, ce que le concept promet, où le titre se posera, et son verdict.
7. **Le choix** : en mode guidé, Claude te montre les trois images et les verdicts, te rappelle que le critère qui compte est la vignette, et te laisse trancher. Tu peux choisir un concept contre l'avis du juge : c'est légitime, et c'est noté comme tel. En mode automatique, il prend le concept que le juge retient avec le meilleur score (à égalité, la meilleure accroche) ; si le juge n'en retient aucun, il prend le meilleur de ceux à retravailler, applique la correction demandée et refait une image avant de choisir. Le choix et sa raison vont au journal, les concepts écartés aussi, avec la leur.
8. **La page de couverture** : Claude crée la page (une seule : si elle existe déjà, il la réutilise). Pour un album cartonné, il la passe à plat et règle son dos, qui se corrige à tout moment jusqu'au tirage. Il y écrit la description du concept retenu, avec la variante de la figure, la direction artistique principale, et un décor si le concept en montre un. Une couverture sans case est la règle ; des cases s'ajoutent seulement si la composition en veut (un médaillon, une vignette insérée). Puis la page entière est générée en qualité finale : haute par défaut, ou celle que tu as retenue.
9. **Le regard** : le juge des couvertures examine la page, contre les fiches de la figure et les images de référence de la direction artistique. S'il la retient, elle est validée. S'il demande une correction, Claude retouche la zone concernée quand elle est localisée (un visage, une main), sinon il relance avec la correction ; trois tours au maximum, le coût affiché à chaque tour. S'il l'écarte, Claude reprend depuis la description, jamais depuis un « presque ».
10. **Le titre, le dos et les mentions** : ils se posent dans le lettrage, sur l'image, et se changent sans rien regénérer. Le titre va dans la zone calme que l'image a réservée, dans la police de l'album ou dans celle que la bible graphique désigne pour le titre ; la ligne d'auteur va en bas. La place du titre est un choix de couverture : si la bible graphique a arrêté la place réservée au lettrage, la couverture la respecte ; si elle est encore « à trancher », la couverture réserve elle-même la place de son titre, sans rien écrire dans la mise en page de la bible. Sur une couverture à plat, le titre et l'auteur se posent sur la première, et le titre du dos est tourné pour se lire de bas en haut, à la française (la convention anglaise est possible) ; il reste dans le dos, et rien ne se pose à cheval sur un pli. Claude rend ensuite la page lettrée et la regarde : le titre est-il lisible réduit au quart ? Couvre-t-il un visage ? Le titre du dos tient-il dans le dos ? Sinon, il corrige. En cas de doute, un dernier passage du juge tranche.
11. **La quatrième de couverture** : c'est une image calme (le monde de l'album, un motif, une figure de dos, un détail), jamais une seconde couverture, et sa moitié inférieure reste unie pour recevoir le texte. Claude écrit le texte de quatrième : le pitch de l'album s'il existe, sinon trois à cinq lignes qui donnent envie sans raconter la fin. Il le fait relire par un juge de dramaturgie si tu le demandes, ou en mode automatique.
    - Couverture à plat : la quatrième est déjà dans l'image (la moitié gauche, plus sobre). Son texte est posé en encart, centré sur la quatrième. Rien de plus à générer.
    - Pages séparées : un seul concept, sans passer par le laboratoire. La page est créée, écrite, générée, regardée par le juge et validée, puis son texte est posé en encart (une boîte, lisible sur n'importe quel fond).

    Les mentions (éditeur, collection, prix ou code-barres) sont posées sur la quatrième si tu les donnes, pour une couverture à plat comme pour des pages séparées ; sinon rien : Claude n'invente pas une mention légale.
12. **Le récapitulatif** : la forme (pages séparées ou à plat, et la largeur du dos), le concept retenu et pourquoi, ce que la couverture promet, le titre et sa place, la quatrième et son texte, ce qui reste fragile (un visage à surveiller à l'agrandissement, un fond chargé sous le titre, un dos à confirmer avec l'imprimeur), et le coût réel dépensé. Une entrée de journal, puis l'annonce de la suite : l'agrandissement et l'export de l'album, où la couverture ouvre et la quatrième ferme d'elles-mêmes (voir la fin de `/bd-album`).

**Les cas où Claude s'arrête pour toi.** Pour passer une couverture à plat, l'album ne doit plus avoir de quatrième à part : l'atelier refuse sinon. En mode guidé, Claude te demande avant de la mettre à la corbeille ; en mode automatique, il ne la jette pas, il s'arrête et te le dit. Et si le budget arrête le travail en route, il te rend un bilan honnête, avec ce qui bloque.

**Ce que la couverture ne fait jamais.** Aucun texte n'est dessiné dans l'image : ni le titre, ni l'auteur, ni le titre du dos, ni un logo, ni un faux code-barres. Aucune ressemblance avec une personne réelle, et aucun style « à la manière de » un auteur vivant nommé. Le cadre de la bible graphique s'applique à la couverture comme à toute planche.

**Quand le fournisseur d'images refuse.** Claude reformule en visant le motif nommé, ne relance jamais à l'identique, et s'arrête proprement s'il s'agit d'un crédit ou d'une clé.

## Ce que ça crée pour vous

- La page de couverture de l'album, avec son image validée
- La quatrième de couverture : une page à part avec son image validée, ou la moitié gauche de la couverture à plat
- Pour un album cartonné : la couverture à plat (quatrième, dos, première), avec la largeur de son dos
- Le lettrage de ces pages : le titre, la ligne d'auteur, le titre du dos, le texte de quatrième, et les mentions que tu as données
- Les trois concepts d'essai, dans le laboratoire de l'atelier
- Au journal : le concept choisi et sa raison, les concepts écartés et la leur, et le bilan
- Le coût réel dépensé

Ce qui n'est pas fait : l'agrandissement, l'export et le master d'impression, qui viennent à la fin de `/bd-album`. À ce moment-là, une couverture à plat sort dans son propre fichier, avec son rembord (ce qui se replie sur le carton), de 15 mm par défaut ou d'une autre largeur si l'imprimeur le demande, prolongé en miroir ou, avec une clé Bria, généré. La largeur du dos reste à confirmer avec l'imprimeur avant le tirage : un dos faux décale la première et la quatrième au pli.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur, et une clé d'images configurée dans l'atelier
- Une bible graphique, avec le style verrouillé (`/bd-da`)
- Le héros, ou les figures que la couverture montrera, avec ses variantes dessinées et ses images de référence étoilées (`/bd-perso`)
- Un budget : ton accord sur le coût estimé en mode guidé, un plafond obligatoire en mode automatique
- Pour un album cartonné : la largeur du dos, donnée par l'imprimeur (à défaut, 12 mm en attendant)

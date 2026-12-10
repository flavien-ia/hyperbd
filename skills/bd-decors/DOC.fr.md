# /bd-decors

Pose les lieux de ton album : proposés dans l'univers, où tu les retiens ou les écartes, puis dessinés selon la direction artistique.

## Quand l'utiliser

À deux moments, avec la même commande. Tu peux aussi dire « les décors » ou « les lieux ».

- Après la direction artistique, avant le scénario : pour les lieux du monde, ceux que la bible nomme (la ville, le lieu central).
- À la fin du scénario : pour les lieux que les scènes ont fait naître (un lieu qui revient sans avoir son décor), et pour les motifs qui doivent rester identiques d'une case à l'autre (un objet, un signe, un véhicule).

Pourquoi deux passes : on ne peut pas savoir avant le scénario qu'un couloir d'hôpital reviendra dans quatre scènes, et dessiner d'avance des décors qui ne serviront pas coûte de l'argent.

Elle ne propose et ne dessine que ce qui manque. Sans bible graphique, elle s'arrête et t'envoie vers `/bd-da`.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher, et annonce toujours un coût avant de le dépenser.

1. **Le point de départ** : Claude relit la bible, la bible graphique, les décors et les propositions de l'univers, les scènes et leurs lieux, et ce qui a déjà été dépensé. Puis il dresse la liste de ce qui manque.
   - Première passe (aucune scène encore) : les lieux que la bible nomme et où l'histoire passera forcément. Trois à six, pas plus.
   - Seconde passe (le récit existe) : pour chaque lieu qui revient dans deux scènes ou plus, a-t-il son décor dans l'univers, avec des références ? Et les motifs qui doivent rester identiques.

   Un lieu qui ne sert qu'une fois ne se fixe pas : la case le décrira.
2. **Les propositions** : pour chaque lieu, une fiche courte (ce qu'il est dans l'histoire, ce qui s'y joue, ce qu'il dit du monde) et une description visuelle de trois ou quatre traits (matières, lumière, échelle). Un motif se propose comme un objet. Tu retiens ou tu écartes dans l'univers, onglet Décors (ou Objets). Dans la seconde passe, Claude relie les scènes au décor retenu : c'est ce qui le fera partir en référence. Quand le récit montre le même lieu sous un autre état (le jour et la nuit, une saison, avant ou après un événement), Claude déclare une variante de ce lieu, comme la variante d'un personnage. La variante de départ naît avec le lieu, elle ne se déclare pas.
3. **La liste à dessiner** : Claude te présente la liste des lieux et des motifs retenus, le nombre d'images et le coût estimé, te la fait valider et attend ton oui avant la première génération payante.
4. **Le dessin** : il suit le même parcours que le tien dans l'atelier.
   - Pour un lieu : la première vue, que tu valides, puis la planche de repérage tirée de cette vue (plan large, contrechamp, détail de matière), dans la lumière de la direction artistique.
   - Pour un motif : une seule image nette, sur fond neutre, sans planche. Elle servira de référence, pas d'illustration.

   Les images arrivent dans l'écran de l'étape, et le prompt utilisé est le même que celui que tu vois dans cet écran.
5. **Le regard de Claude** : il regarde chaque essai, écrit son verdict dessus et écarte lui-même une image qu'il refuse franchement.
6. **Ta sélection** : tu juges dans l'atelier de création. La fiche du lieu (ou de l'objet) dans l'univers ouvre l'étape en cours, où tu valides ou tu écartes. Tu peux aussi demander à Claude de valider pour toi.
7. **Le texte de rappel** : Claude écrit ensuite le texte de rappel du lieu ou du motif. Un décor récurrent se fixe comme un personnage (une fiche, des références, un texte de rappel), et ce texte compte autant que l'image.
8. **Le récapitulatif** : les lieux retenus, ce qui a été dessiné, le coût réel. Claude annonce la suite : après la première passe, le récit (`/bd-scenario`) ; après la seconde, la planche test (`/bd-planche-test`).

Tu peux nommer le projet en lançant la commande, et lui ajouter deux options :

- `--auto` : Claude n'attend pas tes réponses. Pour les propositions, c'est lui qui tranche, et il le note au journal. Pour les images, c'est lui qui valide, sans question à chaque image : le budget que tu donnes au lancement vaut accord et plafond.
- `--budget` suivi d'un montant en dollars : un plafond de dépense, qui n'est jamais dépassé, même d'une image. Si l'estimation le dépasse, Claude te le dit avant de commencer. Il est obligatoire avec `--auto` : sans lui, Claude s'arrête et te le demande.

## Ce que ça crée pour vous

- Dans l'univers, onglet Décors : chaque lieu retenu, avec sa fiche et sa description
- Dans l'univers, onglet Objets : chaque motif retenu
- Pour chaque lieu dessiné : sa première vue validée, sa planche de repérage et son texte de rappel
- Pour chaque motif dessiné : son image de référence et son texte de rappel
- Dans la seconde passe, les scènes reliées à leur décor

Trois images étoilées au plus par lieu ou par objet.

Ce qui n'est pas fait :

- Une proposition n'est jamais dessinée : seulement ce que tu as retenu
- Un lieu qui ne revient pas n'est pas fixé
- Rien n'est posé dans la vue Scénario : un lieu vit dans l'univers

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- La bible graphique, posée avec `/bd-da` (sans elle, la skill s'arrête)
- Une clé d'images configurée dans l'atelier
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

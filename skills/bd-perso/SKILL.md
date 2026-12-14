---
name: bd-perso
description: "Les personnages de l'album, de bout en bout : d'abord le casting comme un graphe de forces (qui incarne quoi, ce qui les lie et les charge), proposé dans l'univers où l'auteur retient ou écarte chaque personnage, avec sa fiche, ses variantes, sa couleur de bulle et une vérification anti-ressemblance ; puis le dessin des seuls retenus (planche de références et portrait par variante, jugés dans l'atelier de création de chaque personnage, gardés dans l'univers). Vient après la direction artistique. Se rappelle autant qu'on veut : ne propose et ne dessine que ce qui manque. Utiliser quand la personne dit « les personnages », « /bd-perso », « qui raconte cette histoire », « dessine les personnages »."
argument-hint: "[projet] [--auto] [--budget <dollars>] [--sans-dessin]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js et une clé d'images configurée dans l'atelier."
---

# Les personnages : des forces incarnées, puis des visages

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Montre l'avancement sous forme d'une courte liste à cocher.
- **Annonce toujours un coût AVANT de le dépenser.** Le dessin est l'étape la plus dépensière du harnais.

Une galerie de fiches bien remplies ne fait pas un récit : ce qui fait un
récit, ce sont les tensions entre les gens. Et ce qui fait tenir un
personnage d'une planche à l'autre, ce n'est pas le talent du modèle, c'est
la **redondance de description** : ses traits re-décrits à chaque fois, mot
pour mot, en plus de ses images de référence. Cette skill fait les deux, dans
cet ordre : écrire, faire retenir, puis dessiner ce qui a été retenu. On ne
paie pas d'images pour un personnage écarté.

Tout se passe dans **l'univers**, onglet Personnages : c'est là que la
personne voit tes propositions (en pointillé, « Proposé par Claude »), lit
leur fiche, les retient ou les écarte. L'univers s'ouvre aussi depuis le
projet, sans le quitter (bouton « Personnages » de la barre des
bibliothèques).

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : reprendre le fil

```bash
S="${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs"
node "$S" docs <projet> --kind brief
node "$S" docs <projet> --kind bible
node "$S" docs <projet> --kind bible-graphique
node "$S" universe <projet>       # personnages retenus (aFiche, variantes, images) et propositions
node "$S" nodes <projet>          # s'il y a déjà des scènes : leur casting (meta.castingIds)
node "$S" costs <projet>
```

Si aucun accès n'est enregistré, envoie vers `/start-hyperbd` et arrête-toi.

- **S'il n'y a pas de bible**, envoie vers `/bd-bible` : un casting sans monde
  n'a pas de forces à incarner.
- **S'il n'y a pas de bible graphique**, tu peux écrire le casting, mais pas le
  dessiner : dis-le, fais les étapes 1 à 5, et renvoie le dessin après
  `/bd-da` (ou passe `--sans-dessin`).
- **Si l'univers a déjà des personnages** (une suite, un univers copié), ils
  existent : ne les recrée pas. Lis leur fiche (`entry <projet> <id>`) et pars
  d'eux. Ne propose que ceux qui manquent.
- **Si des propositions attendent** (dans `universe`, les entrées de
  `propositions` dont le `statut` est `propose` ; celles en `ecarte` ont déjà
  été tranchées), commence par les faire arbitrer.

## Étape 1 : les forces d'abord, les gens ensuite

Ne commence pas par « il me faut un héros ». Commence par : **quelles forces
doivent s'affronter pour que cette histoire dise ce qu'elle a à dire ?** La
bible les a nommées. Pour chaque force, cherche qui l'incarne. Un personnage
né d'une force a des raisons, une histoire et des angles morts ; un
personnage né d'un rôle n'a que des répliques.

Vise peu de personnages. Un récit choral tient à cinq ou six figures qu'on
reconnaît, pas à quinze qu'on confond.

## Étape 2 : les fiches

Une fiche par personnage principal, en Markdown, dans un fichier. C'est elle
que le scénario lira ; elle vit dans l'univers, sur la page du personnage
(le bouton « Fiche », à côté de son nom).

1. **Statut** dans le récit (protagoniste, force adverse, témoin).
2. **Nom** complet, et le prénom d'usage qui servira dans les bulles.
3. **Origine** et **âge**.
4. **Apparence** : trois ou quatre traits qu'on peut redessiner de mémoire.
5. **Ce qu'il fait** dans le monde.
6. **Ce qu'il veut** (le désir affiché) et **ce dont il a besoin**. Quand les
   deux divergent, il y a un personnage.
7. **Ce qu'il paie** au cours du récit.
8. **Liens et tensions** : une ligne par personne, avec la charge (dette,
   secret, rivalité, loyauté contradictoire). C'est ici que vit le graphe des
   tensions : il montre les isolés (personne ne les relie : ils ne servent à
   rien), et il donnera au scénario le test « cette scène déplace-t-elle une
   tension ? ».
9. **Son parler** : une manière à lui, et un exemple de réplique.
10. **Ce qu'il devient** ensuite, s'il y a une suite.

Un personnage secondaire reçoit une fiche courte (qui il est, son rôle dans le
récit, son apparence), pas la fiche en dix points.

## Étape 3 : la vérification anti-ressemblance

Pour chaque personnage principal, cherche activement à qui il ressemble dans
la bande dessinée, l'animation et la culture populaire (recherche web si elle
est disponible). Un personnage qui rappelle immédiatement un autre vole
l'attention du lecteur. Si une ressemblance forte apparaît, ce n'est presque
jamais le concept qu'il faut changer, c'est un ou deux traits : corrige la
fiche avant de proposer.

## Étape 4 : proposer, dans l'univers

Pour chaque personnage, le **conteneur** porte l'identité, la fiche et la
couleur de bulle ; il naît en proposition :

```bash
node "$S" new-entry <projet> --kind character --name "<Nom complet>" \
  --color "<#hex>" --snippet-file apparence-<nom>.txt \
  --fiche-file fiche-<nom>.md --proposition
```

- Le **nom** est celui des bulles : un locuteur se reconnaît à ce que chacun
  de ses mots commence un mot du nom en bibliothèque (« Mira » trouve « Mira
  Vasseur »), et c'est ainsi que la bulle prend sa couleur.
- La **description** (`--snippet-file`) tient en trois ou quatre traits : elle
  part dans CHAQUE génération où le personnage est casté. Pas la fiche.
- Les **couleurs de bulles** se distinguent entre elles, y compris pour un
  lecteur qui distingue mal les couleurs : vérifie les contrastes.

Puis dis à la personne où regarder : l'univers, onglet Personnages
(`app.studio-entremondes.fr/univers/<univers>?onglet=character`), où ses
propositions l'attendent, et demande-lui de trancher : en te répondant, ou
d'un clic (Retenir, Écarter). Une proposition ne sert nulle part tant qu'elle
n'est pas retenue (ni dans les castings, ni à la génération). En `--auto`,
n'attends pas sa réponse : c'est toi qui tranches, avec le panel de juges, et
tu le consignes au journal.

**Reporte ses décisions** (voir `_recit`, « Le récit suit la conversation ») :

```bash
node "$S" set-entry <projet> <entryId> --file retenir.json   # { "statut": "retenu" }
node "$S" set-entry <projet> <entryId> --file ecarter.json   # { "statut": "ecarte" }
```

Ce qu'elle corrige dans une fiche se réécrit là (`set-entry` avec `fiche`).

**Les variantes** (un costume, un âge, une blessure : c'est ce qu'on caste sur
une planche, pas le personnage en général). La variante principale naît avec
le personnage : l'atelier la crée d'office (« Par défaut »), `new-entry` rend
son identifiant (`defaultVariantId`) et `universe` la liste sous le
personnage. Ne la redéclare pas. Seules les variantes en plus (un autre
costume, un autre âge) se déclarent, une fois le personnage retenu, sous son
conteneur, quand une scène en a besoin.

```bash
node "$S" new-entry <projet> --kind character --name "<Nom> (<la variante>)" \
  --parent <id du conteneur> --snippet-file variante-<nom>-<variante>.txt
```

## Étape 5 : la relecture

Fais juger par `incarnation` (des gens ou des porte-voix ?) et `coherence`
(les fiches se contredisent-elles, contredisent-elles la bible ?). Les juges
lisent les fiches par `entry`. Boucle jusqu'à PASS, trois passes au maximum ;
au-delà, livre la meilleure version avec le verdict honnête et ce qui bloque
(c'est la boucle de `_juge`).

## Étape 6 : dessiner ce qui a été retenu

**Seulement avec une bible graphique**, et seulement pour les personnages
retenus. Dessine ce qui sert : avant le scénario, la variante principale des
personnages principaux ; après, les variantes que les scènes castent
(`nodes`, `meta.castingIds`) et qui n'ont pas encore de références.

Présente la liste avant de commencer, avec le nombre d'images et le coût
estimé (voir `${CLAUDE_SKILL_DIR}/../../templates/qualite.md` : la qualité
s'annonce et se demande à la première génération du projet). En guidé, fais-la
valider et attends le oui de la personne avant la première génération
payante : c'est là qu'on coupe, pas après. **En `--auto`, `--budget` (en
dollars) est OBLIGATOIRE** dès qu'on dessine (sans lui, arrête-toi et
demande-le) : pas de question à chaque image, le budget donné au lancement
vaut accord et plafond, jamais dépassé. Un budget passé en guidé est lui aussi
un plafond : ne le dépasse pas, même d'une image, et si l'estimation le
dépasse, dis-le avant de commencer.

Par variante, **deux étapes**, comme dans l'atelier :

- **la première image** (en pied, format portrait), que l'auteur valide ;
- **la planche de références** (format paysage), tirée de l'image validée :
  le visage en plan poitrine, puis en pied de face, de trois quarts, de
  profil et de dos.

Un portrait ou une pose de plus se font ensuite en image libre (`--geste
libre`), à la demande.

Le prompt : **pars de celui que l'atelier assemble** pour la variante. Il met
déjà, dans l'ordre, le cadre de la DA (le style coché par défaut), la
description du personnage et celle de la variante, et la consigne du geste ;
il donne aussi les références, étoilées de la variante d'abord, style ensuite.
C'est le même prompt que l'auteur voit dans l'écran de l'étape (« Voir le prompt envoyé ») :
ce que tu lances, il peut le relancer pareil.

```bash
node "$S" prompt-element <projet> <variante> --geste en-pied      # la première image
node "$S" prompt-element <projet> <variante> --geste references   # la planche, une fois la première validée
```

L'atelier suit ces deux étapes dans cet ordre, comme l'auteur. Une planche
lancée avant qu'une première image soit validée n'a pas de référence à
suivre : ne la lance pas.
Le prompt ne porte jamais le nom du personnage (le modèle l'écrirait dans
l'image) : la description et l'image jointe suffisent.

Complète-le si besoin, sans changer son ordre (le style d'abord, le sujet
ensuite). **Ne fais jamais porter aux images de référence de la direction
artistique l'identité d'un personnage** : elles disent à quoi ressemble
l'ALBUM. Si tu en détoures une
figure, donne-la comme référence SÉPARÉE de costume et de visage. **Décris le
costume en matière et en coupe, pas en nom** (« long manteau de toile de
travail usée, col montant à patte boutonnée, tissu froissé et mat », pas
« veste de toile »). Si ce qui manque est dans la description elle-même,
corrige la description (`set-entry`) plutôt que le seul prompt : elle repart
avec chaque génération.

Lance les essais **sur la variante** (`--entree`) avec **le geste de l'étape**
(`--geste`) : leurs images arrivent dans l'écran de cette étape, sous les yeux
de l'auteur. Les références sont celles que
`prompt-element` a rendues, dans cet ordre.

```bash
node "$S" essai <projet> --entree <variante> --geste en-pied --kind personnage --label "Première image"   --prompt-file premiere-<variante>.txt --size portrait --n 4 --refs <id,id> --wait
node "$S" essai <projet> --entree <variante> --geste references --kind personnage --label "Planche de références"   --prompt-file planche-<variante>.txt --size paysage --n 1 --refs <id,id> --wait
```

Puis :

1. **Le regard** : passe par `_vision-qa` (silhouette lisible en petit ? traits
   re-descriptibles avec des mots ? vues cohérentes entre elles ? DA tenue ?).
   **Écris son verdict sur l'essai**, en une ou deux phrases que l'auteur lira
   sous les images (ce qui tient, ce qui cloche) ; écarte toi-même une image
   que le regard refuse franchement :

```bash
node "$S" verdict <essaiId> --texte "Silhouette nette en petit ; le profil perd la cicatrice."
node "$S" ecarter <imageId>
```

2. **La sélection** : la personne juge dans **l'atelier de création** de
   l'élément : la fiche du personnage dans l'univers ouvre l'étape en cours,
   où elle valide l'image qui devient la référence (puis la planche), ou
   écarte ; les propositions non choisies se rouvrent depuis les pastilles de
   la variante. Dis-lui où regarder
   (`…/univers/<univers>?onglet=character&e=<personnage>`). Relis
   ensuite ce qu'elle a décidé : `candidates <projet> <entrée>` (ce qui reste
   à juger), `entry <projet> <personnage>` (chaque image avec son `role` :
   `reference`, `planche`). Le juge choisit en `--auto`.
3. **La validation**, quand c'est toi qui valides (en `--auto`, ou sur sa
   demande dans la conversation) : le rôle de l'étape, et l'étoile suit
   d'elle-même (la planche, sinon la première image). Ne bascule pas l'étoile
   ensuite : elle est déjà posée.

```bash
node "$S" promote-image <imageId> --entry <variante> --role reference   # la première image
node "$S" promote-image <imageId> --entry <variante> --role planche     # la planche
node "$S" image-role <projet> <imageId> --role reference                # une image déjà là (importée)
```

4. **Le texte de rappel** de la variante : sa description, cinq à dix mots
   précis (la coiffure, un vêtement, une couleur, une particularité). C'est
   la pièce qui fait tenir la cohérence, et elle est en texte.

```bash
node "$S" set-entry <projet> <entryId> --file patch.json
```

## Étape 7 : livrer

Récapitule : les forces et qui les incarne, les trois ou quatre tensions
principales, ce qui a été retravaillé après la vérification de ressemblance,
qui a été retenu ou écarté, ce qui a été dessiné et ce que cela a coûté
(`costs`, le coût réel). Consigne au journal ce qui a demandé plusieurs tours.

Annonce la suite : les lieux (`/bd-decors`), ou laisse `/bd-univers`
enchaîner s'il t'a appelé. Appelée après le scénario, la suite est
`/bd-planche-test`.

Termine par `🎉 PERSONNAGES POSÉS`.

## Règles

- **Un personnage qu'aucune tension ne relie aux autres est à couper ou à
  fusionner.** Dis-le franchement.
- **L'adversaire doit être défendable.**
- **On ne dessine pas une proposition** : seulement ce qui est retenu.
- **Une variante qu'aucune scène ne caste ne se dessine pas** (sauf la
  principale, avant le scénario).
- **Trois images étoilées au plus par entrée.**
- **Le texte de rappel compte autant que l'image.**
- **Ne jamais accepter un « presque » sur un personnage principal.** Il
  reviendra sur soixante planches.
- **Un refus du fournisseur se traite selon la doctrine commune**
  (`${CLAUDE_SKILL_DIR}/../../templates/refus.md`). Une fiche qui déclenche le
  filtre (une arme, une blessure, un corps) se décrit autrement : elle part en
  référence dans chaque planche, et le refus suivrait.
- N'invente pas de personne réelle. Si le projet parle de gens qui existent,
  c'est une décision éditoriale à poser avec la personne.
- **Rien dans la vue Scénario** : un personnage vit dans l'univers.

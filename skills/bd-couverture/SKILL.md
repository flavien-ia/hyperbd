---
name: bd-couverture
description: Fait la couverture et la quatrième de couverture de l'album, en pages séparées ou en couverture à plat (quatrième, dos et première d'un seul tenant) pour un album cartonné. Compose trois concepts d'affiche contrastés, les fait générer en petit dans le laboratoire, les fait juger à taille de vignette (accroche, promesse, place du titre), produit le concept retenu sur le gabarit de la couverture, la fait regarder contre les fiches, pose le titre, le dos et les mentions dans le lettrage (jamais dans l'image), puis fait de même pour la quatrième. Utiliser quand l'album a sa direction artistique et ses personnages dessinés, quand la personne dit « la couverture », « /bd-couverture », « la quatrième », « l'affiche de l'album ».
argument-hint: "[projet] [--quatrieme-seule] [--budget <dollars>] [--auto]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js et une clé d'images configurée dans l'atelier."
---

# La couverture : une image qui promet l'album

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Montre l'avancement sous forme d'une courte liste à cocher, et **le coût cumulé à chaque image**.
- **Annonce toujours un coût AVANT de le dépenser**, et demande confirmation en mode guidé.

Une couverture n'est pas une planche. Elle ne raconte pas, elle promet : en
une seconde, à la taille d'une vignette, elle doit dire le genre, le ton, et
donner envie d'ouvrir. Elle se juge donc en petit, et son titre ne se dessine
jamais dans l'image : il se pose ensuite, dans la police de l'album, là où
l'image lui a laissé la place.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Ce que l'atelier en fait

Deux formes, selon la reliure de l'album :

- **Deux pages séparées** (le défaut) : la couverture, toujours en tête, et la
  quatrième, toujours en fin. Chacune est une page seule en A4 portrait, avec
  son gabarit : une **description** de la page entière (ce que montre
  l'image), et des cases si la composition en veut (un médaillon, une
  vignette insérée). Pas de reliure, pas de gouttière.
- **La couverture à plat**, pour un album cartonné : la quatrième (à gauche),
  le dos (une bande étroite au milieu, à sa vraie largeur) et la première (à
  droite), d'un seul tenant, comme l'imprimeur l'attend. Elle porte sa
  quatrième : une quatrième à part n'existe plus, l'atelier la refuse. À la
  lecture, elle se dédouble en première et quatrième ; au master, elle sort
  dans son propre fichier, avec son rembord (ce qui se replie sur le carton).

Tout le reste (références, génération, juge, lettrage, export) est celui
d'une planche.

## Étape 0 : le pré-vol

```bash
S="${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs"
node "$S" me
node "$S" project <projet>
node "$S" docs <projet> --kind brief
node "$S" docs <projet> --kind bible-graphique
node "$S" universe <projet>
node "$S" planches <projet>
node "$S" costs <projet>
```

Si aucun accès n'est enregistré, envoie vers `/start-hyperbd` et arrête-toi.

Trois conditions, sinon **arrête-toi et dis laquelle manque** :

1. **La bible graphique existe et le style est verrouillé.** Sinon : `/bd-da`.
   Une couverture dans un autre style que l'album ment sur ce qu'il contient.
2. **Le héros (ou les figures que la couverture montrera) a ses variantes
   dessinées et ses images de référence étoilées.** Sinon : `/bd-perso`.
   La couverture montre un visage en très grand : c'est là qu'une dérive se
   voit le plus.
3. **Le budget.** En guidé, annonce le coût estimé et attends le oui de la
   personne avant la première génération payante. **En `--auto`, `--budget`
   (en dollars) est OBLIGATOIRE** : pas de question à chaque image, le budget
   donné au lancement vaut accord et plafond, jamais dépassé.

**La reliure** décide de la forme. Le brief la donne (`/bd-brief` la demande) :

- **cartonné** : couverture à plat. La largeur du dos dépend du nombre de
  pages et du papier : c'est l'imprimeur qui la donne. Sans elle, l'atelier
  part de 12 mm (un album cartonné d'une soixantaine de pages), et on la
  corrigera quand il l'aura dite.
- **broché**, ou rien de décidé : deux pages séparées. Si l'imprimeur demande
  malgré tout une couverture à plat pour un broché, c'est la même, sans
  rembord.

En guidé, si le brief est muet, demande. En `--auto`, prends deux pages
séparées et dis-le.

Regarde ensuite si l'album a déjà une couverture ou une quatrième (`kind`
`couverture` ou `quatrieme` dans la liste des planches ; `aPlat` dit si la
couverture est à plat, avec la largeur de son dos). Si oui, ne la refais pas
en silence : dis ce qu'elle est, et demande s'il s'agit de la reprendre (on
regénère sur la même page) ou de repartir de zéro (on la met à la corbeille,
puis on en crée une neuve : l'atelier n'en accepte qu'une).

Avec `--quatrieme-seule`, ce pré-vol fait, passe directement à l'étape 7
(sur une couverture à plat, la quatrième est déjà dans l'image : il ne reste
que son texte à poser).

## Étape 1 : ce que la couverture promet

Lis la bible et le pitch de l'album :

```bash
node "$S" docs <projet> --kind bible
node "$S" docs <projet> --kind pitch
```

Écris, en cinq lignes, **la promesse** : à qui s'adresse l'album, ce qu'il
est (genre, ton), ce que la couverture doit faire sentir. Puis arrête trois
choix, avec la personne en guidé :

- **le titre** tel qu'il s'imprimera (le titre de travail du projet, sauf
  décision contraire) ;
- **la ligne d'auteur** (nom, ou noms) ;
- **la figure** : le héros, une variante précise (son costume, son état au
  moment que la couverture montre), ou une figure de monde si l'album n'a pas
  de héros unique.

La promesse est le mètre-étalon des concepts : un concept qui ne la sert pas
est écarté, même s'il est beau.

## Étape 2 : trois concepts d'affiche, franchement contrastés

Trois, pas cinq : une couverture se choisit entre des intentions, pas entre
des nuances. Varie **le principe** :

- une **figure** (le héros en gros plan, un regard, une posture) ;
- une **situation** (le héros dans son monde, une tension lisible) ;
- un **signe** (un objet, un motif, une forme qui condense l'album).

Un concept se juge sur **la première de couverture**, même pour une
couverture à plat : c'est elle qu'on voit en vignette. Pour chaque concept,
écris un fichier de prompt : le cadre de la bible graphique tel quel, puis la
description de l'image (sujet, cadrage, lumière, ambiance), puis ces trois
consignes, toujours :

> Composition d'affiche en portrait, une seule image sans cases ni bordures.
> Zone calme et unie dans le tiers supérieur, réservée au titre : rien
> d'essentiel n'y figure. Aucun texte, aucune lettre, aucun logo.

Génère chaque concept dans le laboratoire (les images d'essai de l'atelier,
hors de toute planche), en petit, avec les références de
la figure et les images de référence de la direction artistique (dans
`universe`, `styles`, la DA `styleDefault`, ses images `isDefault`) :

```bash
node "$S" essai <projet> --kind couverture --label "<nom du concept>" \
  --prompt-file concept-1.txt --size portrait --quality low --n 1 \
  --refs <imageIds étoilées de la variante>,<imageIds de référence de la DA> --wait
```

Qualité basse : on juge une intention, pas un rendu. **Avant de lancer** :
annonce le nombre d'images, le coût estimé, le total. Un budget passé ne se
dépasse pas, même d'une image. Un essai refusé dit sa `conduite` et, pour un
refus de sécurité, ses `motifs` : voir les règles.

## Étape 3 : faire juger, à taille de vignette

Fais regarder **chaque concept** par le juge des couvertures, selon le
protocole de `_vision-qa` (images téléchargées, subagent en aveugle, un juge
frais à chaque passe), avec la grille
`${CLAUDE_SKILL_DIR}/../../templates/juges/couverture.md` à la place de la
grille du regard, et `TYPE : concept`. Donne-lui la promesse de l'étape 1
comme brief, les fiches de la figure et les images de référence de la direction
artistique comme références.

Les concepts se jugent **en parallèle**.

Restitue en clair, pour chacun : ce que le juge a vu en vignette, ce qu'il
promet, où le titre se posera, son verdict.

## Étape 4 : choisir

En guidé : montre les trois images et les verdicts, rappelle que le critère
qui compte est la vignette, et laisse trancher. Un concept peut être choisi
contre l'avis du juge : c'est légitime, et cela se consigne comme tel.

En `--auto` : le meilleur `RETENIR` au score global ; à égalité, la meilleure
`accroche`. Aucun `RETENIR` : prends le meilleur `ITERER`, applique son delta,
**et refais une image** avant de choisir. On ne produit pas en grand un
concept que personne n'a trouvé porteur.

Consigne le choix et sa raison au journal ; les concepts écartés y vont avec
la leur.

## Étape 5 : la page de couverture

1. **Créer la page** (une seule : si elle existe déjà, réutilise-la) :

```bash
node "$S" create-planche <projet> --kind couverture --title "Couverture"
```

2. **Album cartonné : la passer à plat**, puis régler son dos. L'atelier
   refuse la bascule si l'album a une quatrième à part : en guidé, demande
   avant de la mettre à la corbeille (`drop-planche`) ; en `--auto`, ne la
   jette pas, arrête-toi et dis-le.

```bash
node "$S" a-plat <plancheId>
node "$S" dos <plancheId> --mm <largeur du dos donnée par l'imprimeur>
```

   Le dos se corrige à tout moment, jusqu'au tirage : le gabarit, le
   lettrage et les retours suivent.

3. **L'écrire** : la description du concept retenu (telle qu'elle a servi au
   laboratoire, corrigée du delta s'il y en a eu) dans le gabarit de la page,
   et le casting dans `draft` (la variante de la figure, la direction artistique principale,
   un décor si le concept en montre un) :

```bash
node "$S" write <plancheId> --file couverture.json
```

```json
{
  "scriptModules": {
    "header": "",
    "cases": [],
    "footer": "<l'ambiance : la lumière, les couleurs dominantes>",
    "pageSeule": true,
    "description": "<ce que montre la page entière : sujet, cadrage, lumière>"
  },
  "draft": {
    "characterIds": ["<id de la variante>"],
    "decorIds": [],
    "plateIds": ["<id de la DA principale : universe.styles, styleDefault>"]
  }
}
```

   Laisse `header` vide : l'atelier y met lui-même l'en-tête d'affiche
   (portrait, zone calme pour le titre, aucun texte), et, à plat, celui de la
   couverture complète (la première à droite avec sa zone de titre, la
   quatrième à gauche, plus sobre, avec une large zone calme pour son texte,
   le dos simple). **Pour une couverture à plat**, pars du gabarit que la
   bascule a laissé (`planche <id>`, champ `scriptModules`) : change
   `description` et `footer`, garde le reste, et n'y mets pas `pageSeule`.
   La description dit l'image continue, d'un bord à l'autre, en nommant ce
   qui tombe sur la première et ce qui tombe sur la quatrième. L'atelier
   garde de lui-même la largeur du dos quand on réécrit le gabarit.

   **Des cases, si la composition en veut** (un médaillon, une vignette
   insérée) : chacune dans `cases`, avec son script et son emplacement en
   fractions de la page (`page: "both"` sur une page seule ; `left` pour la
   quatrième, `right` pour la première, `both` à cheval sur le dos, à plat).
   Une case se génère seule (`generate --mode case --case <id>`), à la
   taille de son emplacement. Une couverture sans case est la règle.

4. **Générer**, en qualité finale (haute par défaut, ou celle que la personne
   a retenue : voir `${CLAUDE_SKILL_DIR}/../../templates/qualite.md`),
   la page entière (la taille est celle de
   l'atelier : portrait, ou les proportions de la couverture à plat, dos
   compris) :

```bash
node "$S" generate <plancheId> --quality high --mode planche --wait
```

5. **Regarder** : le juge des couvertures, `TYPE : page`, contre les fiches
   de la figure et les images de référence de la DA. `RETENIR` : valide la variante.
   `ITERER` : si le delta ne vise qu'une zone (un visage, une main), retouche
   cette zone (`retouch <variante> --rect x,y,w,h --consigne "<delta>"`) ;
   sinon repasse le delta en `--extra`. Trois tours au maximum, le coût
   affiché à chaque tour. `ECARTER` : reprends depuis le prompt, jamais
   depuis un « presque ».

```bash
node "$S" validate <varianteId>     # relancé, il reste validé ; lis `validee` dans la réponse
```

## Étape 6 : le titre, le dos et les mentions, dans le lettrage

Le titre est un **texte libre** du lettrage : il se pose sur l'image, dans la
police de l'album, et se change sans rien regénérer. Lis d'abord ce que la
bible graphique dit de la police. La place du titre est un choix de
couverture, composée comme une affiche : si la bible graphique a arrêté la
place réservée au lettrage, respecte-la ; si elle est encore « à trancher »,
réserve toi-même la place du titre, et n'écris rien dans sa section de mise
en page.

Écris le lettrage de la page, puis valide-le :

```bash
node "$S" set-lettrage <plancheId> --file lettrage-couverture.json --valider
```

Couverture en page séparée :

```json
{
  "bulles": [
    {
      "id": "titre",
      "kind": "texte",
      "text": "<LE TITRE>",
      "color": "#111111",
      "colorAuto": false,
      "placed": true,
      "x": 0.5,
      "y": 0.16,
      "w": 0.8,
      "fontSize": 0.075,
      "bold": true,
      "shadow": true,
      "tail": null,
      "z": 2
    },
    {
      "id": "auteur",
      "kind": "texte",
      "text": "<Prénom Nom>",
      "color": "#111111",
      "colorAuto": false,
      "placed": true,
      "x": 0.5,
      "y": 0.93,
      "w": 0.6,
      "fontSize": 0.028,
      "bold": false,
      "tail": null,
      "z": 1
    }
  ]
}
```

Les coordonnées sont des fractions de l'image (centre `x`, `y` ; largeur
`w` ; taille de police `fontSize` en fraction de la largeur). Le titre va
dans la zone calme que l'image a réservée ; la ligne d'auteur en bas. `font`
prend l'identifiant d'une police du catalogue (`bangers`, `bungee`,
`titan`, `alfa-slab`, `shrikhand`...) quand la bible en désigne une pour le
titre ; sans `font`, c'est la police du lettrage de l'album. `shadow` décolle
le titre d'un fond chargé ; `rot` et `curve` existent pour un titre qui
penche ou qui s'arque.

**Couverture à plat** : les fractions valent pour l'image entière, quatrième,
dos et première. Avec `L = 420 + dos` (en millimètres, pour deux pages A4) :

- la **première** va de `(210 + dos) / L` à 1 ; son centre est à
  `x = (315 + dos) / L` (environ 0,757 pour un dos de 12 mm). Le titre et
  l'auteur s'y posent, avec des `w` et des `fontSize` rapportés à cette
  moitié : un titre de 0,8 page fait `w ≈ 0,39` ;
- le **dos** est centré sur `x = 0,5`. Son titre est un texte libre tourné
  (`rot: -90`, il se lit de bas en haut, à la française ; `90` pour la
  convention anglaise), centré en `y = 0,5`, avec un `fontSize` qui tient
  dans la largeur du dos (au plus les deux tiers de `dos / L`) ;
- la **quatrième** va de 0 à `210 / L` ; son centre est à `x = 105 / L`
  (environ 0,243). Son texte s'y pose à l'étape 7.

Rien ne se pose à cheval sur un pli (entre le dos et une face), sauf ce qui
est fait pour : le titre du dos reste dans le dos.

Puis rends la page lettrée et **regarde-la toi-même** :

```bash
node "$S" rendu <plancheId> --out couverture.png
```

Le titre est-il lisible réduit au quart ? Couvre-t-il un visage ? Le titre du
dos tient-il dans le dos ? Si non, corrige les coordonnées et re-rends. En
cas de doute, un dernier passage du juge des couvertures, `TYPE : lettree`,
tranche.

## Étape 7 : la quatrième de couverture

La quatrième est **une image calme** : le monde de l'album, un motif, une
figure de dos, un détail ; jamais une seconde couverture. Sa moitié
inférieure reste unie : c'est là que le texte se posera.

1. Écris **le texte de quatrième** : le pitch de l'album s'il existe (le
   scénario en produit un), sinon trois à cinq lignes qui donnent envie sans
   raconter la fin. Fais-le relire par le juge `dramaturgie` (protocole de
   `_juge`, type « document ») si la personne le demande ou en `--auto`.

2. **Couverture à plat** : la quatrième est déjà dans l'image (la moitié
   gauche, sobre, que l'en-tête de l'atelier a demandée). Pose son texte en
   **encart** dans le lettrage de la couverture, centré sur la quatrième
   (`x` autour de 105 / L), puis rends et regarde. Rien à générer de plus.

3. **Pages séparées** : un seul concept, sans laboratoire, en guidé comme en
   auto. Crée la page, écris-la (même gabarit qu'à l'étape 5, sa description
   disant l'image calme), génère, fais regarder (`TYPE : page`), valide :

```bash
node "$S" create-planche <projet> --kind quatrieme --title "Quatrième de couverture"
node "$S" write <plancheId> --file quatrieme.json
node "$S" generate <plancheId> --quality high --mode planche --wait
node "$S" validate <varianteId>
```

4. Pose le texte en **encart** (une boîte, lisible sur n'importe quel fond)
   et les mentions en texte libre (éditeur, collection, prix ou code-barres
   si la personne les donne ; sinon rien : on n'invente pas une mention
   légale), puis valide le lettrage :

```json
{
  "bulles": [
    {
      "id": "pitch",
      "kind": "encart",
      "text": "<le texte de quatrième>",
      "color": "#111111",
      "colorAuto": false,
      "placed": true,
      "x": 0.5,
      "y": 0.72,
      "w": 0.78,
      "fontSize": 0.026,
      "bold": false,
      "tail": null,
      "z": 2
    }
  ]
}
```

   (À plat, ajoute cet encart, et les mentions s'il y en a, à la liste
   COMPLÈTE du lettrage de la couverture, sur la quatrième : `x` autour de
   0,243, et `w` autour de 0,38 pour l'encart.)

Rends, regarde, corrige s'il le faut.

## Étape 8 : livrer

```bash
node "$S" costs <projet>
```

Récapitule : la forme (pages séparées ou à plat, et la largeur du dos), le
concept retenu et pourquoi, ce que la couverture promet, le titre et sa
place, la quatrième et son texte, ce qui reste fragile (un visage à
surveiller à l'agrandissement, un fond chargé sous le titre, un dos à
confirmer avec l'imprimeur), et le coût réel dépensé.

Une entrée de journal, puis annonce la suite : l'agrandissement et l'export
de l'album, où la couverture ouvre et la quatrième ferme, d'elles-mêmes. Une
couverture à plat sort au master dans son propre fichier, avec un rembord de
15 mm par défaut (`export --kind master --rembord <mm>` si l'imprimeur en
veut un autre), prolongé en miroir ou, avec une clé Bria, généré (voir la fin
de `/bd-album`).

Termine par `🎉 COUVERTURE POSÉE` (ou `🎉 QUATRIÈME POSÉE` avec
`--quatrieme-seule`). Si le budget a arrêté la boucle, ne termine pas ainsi :
rends le bilan honnête, avec ce qui bloque.

## Règles

- **Le titre ne se dessine jamais dans l'image.** Ni le titre, ni l'auteur,
  ni le titre du dos, ni un logo, ni un faux code-barres : le modèle écrit
  dans une police de son invention, cuite dans les pixels, et rien ne la
  recouvre proprement. Tout texte est du lettrage.
- **Une couverture se juge en vignette.** Si tu ne montres que des images en
  grand, tu fais choisir sur un critère qui ne sera jamais celui du lecteur.
- **Une seule couverture, une seule quatrième.** L'atelier refuse la
  seconde : pour repartir de zéro, on met l'ancienne à la corbeille
  (`drop-planche`), on le dit, et on l'écrit au journal. Une couverture à
  plat porte sa quatrième : pas de quatrième à part.
- **La largeur du dos vient de l'imprimeur.** Un dos faux décale la première
  et la quatrième au pli : on la confirme avant le tirage.
- **Le budget est un plafond, pas une estimation.** L'atteindre arrête la
  boucle et rend le bilan de ce qui a été fait.
- **On ne repart jamais d'un « presque ».** Trois tours au maximum par page ;
  au-delà, c'est le concept qui est en cause, pas le modèle.
- **Aucune ressemblance avec une personne réelle**, et aucun style « à la
  manière de » un auteur vivant nommément : des qualités graphiques, pas une
  signature.
- **Le cadre de la bible graphique s'applique à la couverture comme à toute
  planche.** Une couverture qui en sort trompe sur l'album.
- **Un refus du fournisseur se traite selon la doctrine commune**
  (`${CLAUDE_SKILL_DIR}/../../templates/refus.md`) : on reformule en visant
  le motif nommé, on ne relance jamais à l'identique, on s'arrête proprement
  pour un crédit ou une clé.

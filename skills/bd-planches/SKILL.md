---
name: bd-planches
description: "Le gros œuvre : produit les planches d'une scène en images, une par une. Vérifie que tout est prêt avant de dépenser (bible graphique, variantes castées, scripts, budget), génère, fait regarder chaque planche par un juge multimodal avec les références sous les yeux, itère ou régénère selon son verdict, valide et dérive le lettrage. Affiche le coût à chaque pas. Utiliser après les dialogues, quand la personne dit « produis les planches », « dessine la scène », « /bd-planches »."
argument-hint: "[projet] [--scene <id>] [--planches id,id] [--budget <dollars>] [--auto]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js et une clé d'images configurée dans l'atelier."
---

# Produire les planches

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Montre l'avancement sous forme d'une courte liste à cocher, et **le coût cumulé à chaque planche**.

C'est la skill qui dépense à chaque pas. L'écriture (le brief, le scénario, les
dialogues) est du texte et ne coûte rien ; ici, comme pour les images de
l'univers, la planche test et la couverture, chaque tour se paie. La discipline n'est donc pas une
précaution, c'est le cœur du métier : une planche mal préparée coûte le même
prix qu'une bonne, et se découvre après.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : le pré-vol

Quatre vérifications avant la moindre dépense. Si l'une manque, **arrête-toi et
dis laquelle** : produire quand même, c'est fabriquer des images à refaire.

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" docs <projet> --kind bible-graphique
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" universe <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" planches <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" costs <projet>
```

Si aucun accès n'est enregistré, envoie vers `/start-hyperbd` et arrête-toi.

1. **La bible graphique existe et le style est verrouillé.** Sinon : `/bd-da`.
   Dessiner avant d'avoir arrêté le style, c'est produire des images à jeter.
2. **Les variantes sont castées et ont leurs images de référence étoilées.**
   Une planche se caste avec des VARIANTES (un costume, un âge, un état), pas
   avec des personnages en général. Sinon : `/bd-perso` (et `/bd-decors`
   pour un décor récurrent sans références).
3. **Les scripts modulaires et le gabarit sont posés** : cases, répliques,
   et l'emplacement de chaque case sur la double page. Sinon :
   `/bd-dialogues`.
4. **Le budget.** En guidé, annonce le coût estimé du scope et attends le oui
   de la personne avant la première génération payante.
   **En `--auto`, `--budget` (en dollars) est OBLIGATOIRE** : pas de question
   à chaque image, le budget donné au lancement vaut accord et plafond, jamais
   dépassé. Une boucle qui dépense sans plafond est un défaut, pas une
   commodité.

Annonce ensuite, en clair : le nombre de planches du scope, le coût estimé, le
coût déjà dépensé sur le projet.

**La qualité des images se dit avant de générer.** Applique
`${CLAUDE_SKILL_DIR}/../../templates/qualite.md` : si le journal ne porte
pas encore d'entrée « Qualité des images », c'est la première fois ; annonce
les réglages (les cases en qualité moyenne, la planche entière en haute
définition), ce que ça coûte, dis à la personne qu'elle peut en changer à
tout moment (en te le demandant, ou dans l'atelier), demande si ça lui
convient, et consigne sa réponse. Si l'entrée existe, applique-la.

## Étape 1 : planche par planche, dans l'ordre du récit

Le scope : les planches de la scène (`--scene`), ou seulement celles que
`--planches` désigne par leur id (c'est ainsi que `/bd-album` fait reprendre
une planche après la relecture). Sans `--scene` ni `--planches`, demande à la
personne, en proposant la première scène non produite.

Pour chaque planche du scope, dans l'ordre où on la lira :

### 1. Générer : des cases à la planche

**On ne fait pas une planche d'un coup.** Une planche de l'atelier est une
double page, et elle se fabrique en deux temps :

**a. Case par case.** Le gabarit est posé (`/bd-dialogues` : chaque case a sa
place et sa taille sur la double page, ses personnages et son décor). Génère
chaque case seule, regarde-la, retiens la meilleure :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" generate <plancheId> --mode case --case <caseId> --quality medium --wait
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" validate <varianteId> --case <caseId>
```

Une case sort au ratio de son emplacement sur le gabarit : **ne donne jamais
de taille**, ni pour une case ni pour une planche. Une case prend les
personnages et le décor de la case (`characterIds`, `decorIds` dans la case
du script), pas ceux de la planche. Les cases d'une planche sont
indépendantes : lance-les ensemble, puis regarde-les ensemble.

**b. La planche, à partir de ses cases.** Une fois les cases retenues,
génère la planche entière :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" generate <plancheId> --mode planche --quality high --wait
```

La planche entière est l'image qu'on lit et qu'on imprime : elle se génère
en **haute** définition par défaut (3408 x 2416 pour une double page), les
cases restant en moyenne puisqu'elles ne servent que de matière. Si la
personne a retenu une autre qualité (voir le journal), c'est la sienne qui
part, pour les cases comme pour la planche.

L'atelier pose chaque case retenue à son emplacement exact sur la double
page (les cases encore vides restent en réserve numérotée), envoie ce gabarit
en tête des références, avec la consigne d'intégration : respecter la mise en
page, reprendre les cases dessinées telles quelles, harmoniser l'encrage, les
couleurs et la lumière, dessiner les cases en réserve d'après le script.
C'est le comportement par défaut dès qu'une case est retenue, exactement
comme le bouton « Générer la planche » de l'atelier. `--gabarit aucun` repart
du prompt seul : ne le fais que si la personne le demande.

Le mode page (page gauche, page droite) n'existe plus : on passe des cases à
la planche.

**Le texte ne se dessine jamais dans l'image.** L'atelier l'impose : le
modèle réserve les espaces, et rien d'autre. C'est ce qui rend possible tout
ce qui suit : dériver les répliques du script, les composer dans la police de
l'album, les traduire, sortir un export sans texte pour l'imprimeur. Un
dialogue peint dans les pixels serait définitif, dans une police que personne
n'a choisie : il n'existe plus d'option pour le demander.

### 2. Regarder

Fais examiner l'image par `_vision-qa`, avec les références SOUS LES YEUX du
juge :

- **les fiches des variantes CASTÉES sur cette planche** (pas le personnage en
  général) ;
- **le décor** de la scène ;
- **la direction artistique principale** (son id en `plateIds`) ;
- **la planche précédente VALIDÉE de la même scène**, pour la continuité.

**Un seul assemblage, puis le juge, puis une correction seulement si un
point BLOQUANT tombe** (la liste écrite au découpage, voir `/bd-dialogues`).
Un défaut que la liste dit TOLÉRÉ ne se corrige pas : il se note. Le juge
regarde en aveugle, il ne connaît pas tes intentions : lis son verdict comme
un diagnostic, pas comme un arbitre ; une irrégularité voulue n'est pas une
faute.

Trois pièges appris à la production, qui coûtent cher si on les ignore :

- **Les images de référence de la DA ne portent pas l'identité d'un personnage.** Si l'une
  montre quelqu'un, détoure-le ou dis explicitement au juge de ne pas s'y fier
  pour un visage : sinon il compare un personnage à un autre.
- **Une image de référence peut contredire la bible qu'elle est censée
  incarner.** Quand les deux divergent, c'est la bible qui fait foi, et l'écart
  se consigne.
- **Un visage secondaire prend les traits du personnage présent.** Une photo
  au mur, un portrait, un écran qui montre quelqu'un : dans une case où figure
  un personnage de référence, ce visage-là finit par lui ressembler (vu en
  novembre 2026 : la photo d'un grand-père a pris le visage de l'expert assis
  devant). Demande-toi d'abord si cette image dans l'image est nécessaire ; si
  elle l'est, décris-la sans visage lisible, ou en silhouette.

### 3. Trancher, selon le verdict

Le juge rend trois verdicts (VALIDER, ITÉRER, REGÉNÉRER) ; RETOUCHER est la
façon de répondre à un ITÉRER dont le delta ne concerne qu'une case.

- **VALIDER** : retiens la variante.
  ```bash
  node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" validate <varianteId>
  ```
  `validate` laisse la variante validée, même relancé ; lis `validee` dans
  la réponse. Pour retirer une validation : `unvalidate <varianteId>`.
- **ITÉRER** : un défaut localisé. Repasse le delta du juge en `--extra`, sans
  toucher au reste du prompt. **Trois tours par planche au maximum**, et le
  coût cumulé s'affiche à chaque tour.
- **RETOUCHER** : quand le delta du juge ne concerne qu'une case (un visage,
  une main, un objet, un détail de décor), ne régénère pas la planche :
  repeins la case sur l'image elle-même, le reste est gardé tel quel.
  ```bash
  node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" retouch <varianteId> --case <caseId> --consigne "<le delta, tel quel>" --wait
  ```
  Une image en retour, une variante de plus dans la mosaïque, l'originale
  intacte. Hors de la zone désignée, l'atelier remet l'original au pixel près :
  seule la case change. C'est le tour le moins cher et le plus sûr : à
  préférer à ITÉRER dès que le juge nomme une case. La consigne reste lue par
  le modèle comme une règle : nomme ce qui change DANS la case, jamais un
  motif en général (« retire la barre de l'engrenage », pas « retire les
  barres »), puis regarde la double page entière. Sur l'image entière d'une planche (ou d'une
  couverture, qui a son gabarit et ses cases), `--case` suffit ; sur une
  image de case, ou pour une zone plus fine qu'une case, désigne-la par
  `--rect x,y,w,h` en fractions de l'image.
- **REGÉNÉRER** : le rendu est à côté. Reprends depuis le prompt, jamais depuis
  un « presque » : partir d'une image ratée pour la rattraper coûte plus cher
  que recommencer, et donne moins bien.

### 4. Faire naître le lettrage, une fois

Une fois l'image de la planche validée :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" derive-lettrage <plancheId>
```

Le lettrage naît avec la planche : ses bulles viennent des répliques du
script, et chacune naît en haut de la case qui porte sa réplique (d'où
l'importance d'un gabarit posé : sans emplacements, elles naissent au
centre). Les PLACER finement et les valider, c'est le travail de
`/bd-lettrage` : ne le fais pas ici.

Cette naissance n'a lieu qu'une fois. Une planche **déjà lettrée** qu'on vient
de regénérer garde son lettrage : ne dérive pas de nouveau, les bulles gardent
leur place, et c'est `/bd-lettrage` qui vérifiera qu'elles tombent encore
bien sur la nouvelle image. Si l'atelier répond que le lettrage a été
retouché depuis sa dérivation, ou que la page est verrouillée, c'est une
protection : on ne force pas.

## Quand le fournisseur refuse

Une génération peut revenir en erreur avec une **raison** (`errorReason`) :
`refus_securite`, `credit_epuise`, `plafond_facturation`, `limite_debit`,
`cle_refusee`, `autre`. La réponse porte aussi la `conduite` à tenir et, pour
un refus de sécurité, ses `motifs` en clair (« violence », « contenu
sexuel »...) : c'est sur le motif nommé que la reformulation doit porter. La
conduite pour chaque raison est fixée dans
`${CLAUDE_SKILL_DIR}/../../templates/refus.md` : lis-la au premier refus, et
applique-la sans la réinterpréter. En deux lignes :

- **`refus_securite`** : ne relance jamais à l'identique. Reformule ce que
  l'image montre (suggérer, hors champ, retirer les mots qui déclenchent,
  aucune personne réelle, vérifier les références), trois tours au maximum,
  puis fais la planche autrement (une case, un autre cadrage, un import) et
  écris-le au journal.
- **`credit_epuise`, `plafond_facturation`, `cle_refusee`** : arrête la
  scène proprement, dis ce qu'il faut faire, ne marque rien comme raté.
  `limite_debit` : attends une minute, une fois. `autre` : un essai, puis
  montre le message brut.

Dis toujours la raison en clair à la personne, et ce que ça a coûté.

## Étape 2 : le rythme du travail

- **En guidé, arrête-toi à CHAQUE planche.** L'humain regarde dans l'atelier
  web, où le canvas est commun, et tranche. C'est lui qui décide, pas toi.
- **En `--auto`, le juge tranche** et tout va au journal : chaque planche, son
  verdict, ses tours, son coût. Une planche produite sans trace est une planche
  qu'on ne saura pas refaire.

## Étape 3 : le bilan du scope

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" costs <projet>
```

Dis, sans arrondir en ta faveur : le coût RÉEL (pas l'estimation), les planches
validées, celles en attente, celles qui ont demandé plusieurs tours et
pourquoi, ce qui reste fragile pour la suite.

Puis une entrée de journal.

Termine par `🎉 SCÈNE PRODUITE (n planches, x $)`. Si le scope n'a pas été
tenu, ne le termine pas ainsi : rends le bilan honnête, avec ce qui bloque.

## Reprise

Relancer cette skill relit l'état du serveur : quelles planches ont une image,
laquelle est validée, ce qui a coûté quoi. **Jamais un fichier local.** Une
session interrompue au milieu d'une scène reprend à la planche suivante sans
rien reconstituer.

## Règles

- **Le budget est un plafond, pas une estimation.** L'atteindre arrête la
  boucle et rend le bilan de ce qui a été fait.
- **Le coût s'affiche à chaque pas**, cumulé. Une dépense qu'on découvre à la
  fin est une dépense qu'on n'a pas décidée.
- **On ne repart jamais d'un « presque ».** C'est la fausse économie la plus
  chère de tout le harnais.
- **Une planche validée ne se regénère pas** sans le dire et sans l'écrire au
  journal : quelqu'un a peut-être déjà lettré dessus. Une planche dont le
  lettrage est verrouillé (`lettrageVerrouille`) est finie : pas du tout sans
  l'accord de la personne.
- **La continuité se juge contre la planche précédente VALIDÉE**, jamais contre
  la dernière version produite : sinon la dérive s'installe planche après
  planche sans que rien ne la signale.
- Si une planche demande trois tours, c'est presque toujours le script qui est
  en cause, pas le modèle. Dis-le au lieu de payer un quatrième tour.

## La suite

Annonce la suite : le lettrage des planches validées (`/bd-lettrage`), ou laisse `/bd-album` enchaîner s'il t'a appelé.

---
name: bd-dialogues
description: Découpe une scène en planches et en cases, puis y écrit les dialogues, case par case. Répartit la scène sur son budget de planches avec valeur de plan et angle, crée les planches et les rattache à leur scène, écrit les répliques DANS les cases (le lettrage s'en dérive ensuite), puis fait juger la voix (épreuve d'aveugle mesurée) et la grammaire visuelle avant qu'une seule image soit payée. Utiliser après la bible de voix, quand la personne dit « écris les dialogues », « découpe la scène », « /bd-dialogues ».
argument-hint: "[projet] [--scene <nom ou id>] [--auto]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js."
---

# Les dialogues : découper, puis faire parler

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Montre l'avancement sous forme d'une courte liste à cocher.

Tu transformes une scène en planches écrites. Rien n'est dessiné ici, et rien
ne coûte : c'est le dernier moment où corriger est gratuit.

**Une scène à la fois.** Une scène est l'unité de travail, l'unité de journal
et l'unité de reprise : si la session s'interrompt, on reprend à la scène
suivante sans rien reconstituer.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : reprendre le fil

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" nodes <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" docs <projet> --kind voix
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" docs <projet> --kind bible-graphique
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" planches <projet>
```

Si aucun accès n'est enregistré, envoie vers `/start-hyperbd` et arrête-toi.

Trois arrêts nets :

- **Pas de structure validée** : renvoie vers `/bd-scenario`.
- **Pas de bible de voix** : renvoie vers `/bd-voix`. Écrire des dialogues sans
  elle, c'est écrire tous les personnages avec la même bouche, et le découvrir
  trois scènes plus tard.
- **Pas de bible graphique** : renvoie vers `/bd-da`. Le gabarit et la place du
  lettrage contraignent le découpage : les ignorer, c'est cadrer des plans qui
  ne pourront pas recevoir leurs bulles.

Puis identifie la scène à traiter (l'argument `--scene`, ou la première scène
validée sans planches) et relis son synopsis, son budget de planches, et les
tensions qu'elle doit déplacer. Relis aussi son dialogue d'esquisse
(`node <scène>`), s'il y en a un : c'est ta matière première. Il cesse d'être
lu dès que la première planche est rattachée à la scène.

**Une scène déjà lettrée ne se redécoupe pas ici.** Si ses planches ont un
lettrage, ses dialogues vivent désormais dans ce lettrage : une retouche de
réplique passe par le dialogue de la scène (devenu le texte lettré de ses
planches, voir `_recit`) ou par
`/bd-lettrage`, jamais par un nouveau script suivi d'une nouvelle dérivation,
qui effacerait ce que la personne a corrigé. Redécouper une scène lettrée est
une décision lourde : dis-le, et ne le fais que si la personne le demande.

## Étape 1 : le découpage

Répartis la scène sur son budget de planches. Propose une grille **case par
case**, et fais-la valider AVANT d'écrire la moindre réplique. En `--auto`
(c'est ainsi que `/bd-album` t'appelle quand il est en auto), ne t'arrête
pas : c'est toi qui tranches la grille, et tu le consignes au journal de la
scène (étape 5).

Pour chaque case :

1. **La valeur de plan** (plan large, plan moyen, gros plan, très gros plan) et
   **l'angle** (de face, plongée, contre-plongée, de dos). Dis-les explicitement :
   sans eux, le générateur choisit, et il choisit toujours le plan moyen de face.
2. **Ce qui s'y passe** : une action, un geste, un regard. Concret et visible.
3. **Ce qui s'y dit**, s'il s'y dit quelque chose.

Trois choses à tenir en composant :

- **Le rythme.** Une planche a besoin de respirations (des cases à zéro ou deux
  mots) et d'un accent (un endroit où elle s'ouvre). Une planche sans accent est
  plate même si chaque case est juste.
- **La dernière case.** C'est elle qui donne envie de tourner la page. Elle doit
  finir sur quelque chose, pas s'arrêter parce que la place est finie.
- **La place du lettrage.** La bible graphique dit où les bulles se posent,
  une fois sa grammaire de mise en page arrêtée (plus bas) : laisse-leur
  l'air correspondant dans les cadrages.

### Le gabarit : la structure de la double page

**Une planche de l'atelier est une double page** : page de gauche, page de
droite, reliure au milieu. Le gabarit dit où est chaque case et quelle place
elle prend. Ce n'est pas un détail de maquette : c'est lui que l'atelier
remplit case par case, puis qu'il envoie à l'IA pour intégrer la planche
(`/bd-planches`), et c'est en haut de leur case que les bulles naissent.
Sans gabarit, le générateur décide seul de la mise en page.

Deux choix d'album se posent ici, et non à la direction artistique : la mise
en page (gaufrier régulier, cases libres, pleine page, débordements) et
l'unité de production.
`${CLAUDE_SKILL_DIR}/../../templates/choix-album.md` dit ce qui s'y joue,
et ce que chaque famille graphique en faisait.

**La mise en page s'arrête ici, et s'écrit dans la bible graphique.** Relis sa
section « Grammaire de mise en page » :

- **Elle est déjà remplie** (la planche test l'a arrêtée, une scène est déjà
  découpée, ou l'album est commencé) : elle fait foi, on ne redécide pas.
- **Elle dit « à trancher »** : arrête-la avec la personne avant de poser la
  grille de cette scène (les cases par planche, ce qui autorise une pleine
  page, les seuils de variété, la place réservée au lettrage, l'effet de
  mise en page signature). En `--auto`,
  c'est toi qui l'arrêtes. Puis écris-la dans la bible graphique : relis le
  document entier, remplis cette section sans toucher au reste, réécris-le,
  et consigne-le au journal.

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" docs <projet> --kind bible-graphique   # son id
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" doc <id>                               # son texte entier
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" write-doc <id> --body-file bible-graphique.md
```

Pense la structure de chaque double page AVANT de la poser, et montre-la :

- **La hiérarchie.** Une case dominante (l'accent), des cases moyennes, des
  petites pour les respirations. Des tailles franchement inégales : cinq
  bandes de même largeur ne font pas une planche.
- **Les deux pages.** La page de gauche se lit avant celle de droite, chacune
  de haut en bas. Le bas de la page de droite est la chute de la planche.
  Une case à cheval sur la reliure (`both`) est un effet fort, à réserver
  au grand moment, et jamais avec un visage sur la reliure.
- **Les raccords.** Un cadrage repris d'une planche à l'autre se repose à la
  même place et à la même taille.

Chaque case porte sa place en fractions de la double page entière (0 à 1) :
`page` (`left`, `right` ou `both`) et `layout` `{x, y, w, h}`. La page de
gauche va de x = 0 à 0,5, la droite de 0,5 à 1. Laisse des marges (0,02) et
des gouttières (0,015 environ), et ne fais pas toucher la reliure à une case
qui n'est pas `both`.

Chaque case porte aussi **ses** personnages et **son** décor
(`characterIds`, `decorIds` : les variantes, pas les conteneurs) : une case
générée seule ne reçoit que les références de sa case.

## Étape 2 : écrire dans les cases

Crée les planches et rattache-les à leur scène :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" create-planche <projet> --title "<titre>"
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" write <plancheId> --file <planche.json>
```

Le fichier porte le script modulaire : une case par entrée. **Chaque case
se suffit à elle-même** : depuis que l'atelier fabrique une planche à partir
de ses cases, une case n'hérite plus de rien, ni de l'en-tête de la planche,
ni de son ambiance, ni de ses références. Le script d'une case contient sa
description ET ses répliques, au format `Nom : texte`, une par ligne.

**Deux à quatre contraintes par case, pas plus.** Chaque contrainte de trop
dilue les autres, et se paie en générations. Avant de générer, écris pour
chaque planche ce qui est **BLOQUANT** (sans quoi la case ne raconte plus
rien : un geste, un regard, un objet qui reviendra) et ce qui est **TOLÉRÉ**
(un détail de décor, une couleur approximative), dans le journal du projet :
c'est cette liste, et elle seule, qui décidera au verdict. Mesuré sur un
album de 24 pages (novembre 2026) : de 20 générations pour la première
double page à 6 pour la quatrième, validée du premier coup, à mesure que les
contraintes se resserraient.

```json
{
  "sceneId": "<id de la scène>",
  "scriptModules": {
    "header": "",
    "cases": [
      {
        "id": "c1",
        "page": "left",
        "layout": { "x": 0.02, "y": 0.03, "w": 0.46, "h": 0.55 },
        "intro": "Case dominante de la page de gauche.",
        "script": "<plan, angle, geste, décor, lumière>\n@Mira regarde @Tobias.\nMira : <réplique>",
        "ambiance": "<facultatif : la lumière et les couleurs de CETTE case>",
        "characterIds": ["<variante>"],
        "decorIds": ["<décor>"],
        "plateIds": ["<la DA principale>"]
      }
    ],
    "footer": ""
  },
  "draft": {
    "characterIds": ["<toutes les variantes de la planche>"],
    "decorIds": ["<les décors>"],
    "plateIds": ["<la DA principale>"]
  }
}
```

Quatre choses à tenir, toutes vérifiées dans l'atelier :

- **`plateIds` dans CHAQUE case.** C'est l'id de la direction artistique
  principale (`universe`, `styles`, celle qui est `styleDefault`) : elle porte
  le texte et l'image de référence du style. Une case qui ne la nomme pas se
  dessine sans style ; celle de `draft` ne sert qu'à la planche entière.
- **`header` et `footer` restent vides** (les deux champs sont obligatoires,
  mais l'atelier n'envoie plus l'en-tête d'une planche, et présente
  l'ambiance de la planche, son `footer`, comme un champ ancien, à vider).
  La lumière et l'atmosphère se disent dans le texte de chaque case, ou dans
  l'`ambiance` de cette case, qui reste, elle, un champ vivant et facultatif.
- **`@Nom` dans le texte d'une case** rattache un personnage ou un décor à ses
  images de référence (« @Mira », « @Augustin Crane ») : le nom doit être
  celui d'une entrée citée dans `characterIds` ou `decorIds` de la case. Sans
  l'arobase, le modèle reçoit les images sans savoir qui est qui.
- Une case sans personnage (un décor, un objet, un insert) garde quand même
  son décor et son style.

**Ne mets ni `size` dans `draft`, ni `pageSeule`** : l'atelier connaît le
format de l'album (la double page). Une taille portrait posée là fait sortir
une page simple dans un cadre de double page, avec la reliure au milieu.

**Vérifie que l'écriture a pris** (la réponse ne dit pas d'erreur, et
`planche <id>` rend bien les cases) avant d'aller plus loin : un script
refusé laisse la planche vide.

**Les répliques vont DANS les cases, jamais ailleurs.** Le lettrage en naîtra,
une fois, quand la planche sera produite (`/bd-planches`) : taper une réplique
ailleurs créerait une seconde version du même dialogue. Après cette naissance,
c'est le lettrage qui fait foi, et le script n'est plus relu : tant que la
planche n'est pas produite, corrige donc ici autant qu'il le faut, c'est
gratuit. Entre le découpage et la naissance du lettrage, la vérité est le
script des cases : c'est là qu'une réplique se corrige, et le dialogue de la
scène ne se retouche pas (voir `_recit`).

Une réplique porte le texte exact qui sera lettré, rien d'autre : pas de
marque, pas de note entre crochets, pas d'indication de ton collée au texte.
Le lettrage prend la ligne telle quelle, et tout signe tapé là s'imprimerait
dans la bulle. Une indication de ton va dans la parenthèse du locuteur
(`Tobias (bas) : ...`), qui ne s'imprime pas.

Rattache la planche à sa scène (`sceneId`) : c'est ce lien qui permettra de
juger la scène entière, de la reprendre, et de la retrouver.

## Étape 3 : la relecture, avant de payer quoi que ce soit

**0. Le pré-contrôle des refus.** Relis chaque case contre
`${CLAUDE_SKILL_DIR}/../../templates/refus.md` : un acte violent explicite,
un corps dénudé, une personne réelle reconnaissable, une marque, un mineur en
situation ambiguë, se réécrivent MAINTENANT, en choisissant ce que l'image
montre et ce qu'elle laisse deviner. C'est un choix de mise en scène (hors
champ, suggestion, conséquence plutôt qu'acte), pas une édulcoration du
récit, et il se consigne. Une case refusée par le fournisseur coûte un tour
payé et trois reprises ; une case relue ici ne coûte rien.

**1. Le contrôle mécanique.**

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/bd-lint.mjs" --projet <projet>
```

Il ne dit pas si c'est bien écrit : il dit qu'une bulle déborde de sa case,
qu'une planche ne raconte rien, qu'un cadrage n'a pas été choisi, qu'un tiret
interdit s'est glissé dans une réplique. Corrige, relance jusqu'à ce qu'il se
taise sur cette scène.

**2. L'épreuve d'aveugle sur les répliques de la scène.**

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" repliques <projet> --scene <sceneId>
node "${CLAUDE_SKILL_DIR}/../../scripts/attribution.mjs" prepare \
  --in <repliques.json> --anon <anonyme.md> --cle <cle.json> \
  --bible <bible-de-voix.md>
```

**`--bible` n'est pas optionnel en pratique.** Il recoupe les répliques de la
scène avec les échantillons canoniques. Écrire une scène en reprenant ces
échantillons fait monter l'attribution à 100 % sans rien prouver : on mesure
alors si un lecteur reconnaît des phrases déjà lues. Si le rapport annonce des
répliques recyclées, la mesure est contaminée : réécris ces répliques avant de
la lire.

La sortie de la première commande se passe telle quelle à la seconde. Lance un
attributeur (subagent, type general-purpose) qui reçoit **l'énoncé anonyme et la
bible de voix**, et rend un JSON `{"1": "Nom", ...}` et rien d'autre. Ici, il
PEUT lire les échantillons de la bible : le texte à attribuer est différent, la
mesure reste honnête. Il ne voit jamais la clé.

Dis-lui explicitement de se fonder sur **la voix seule** et non sur le sujet
abordé. Sans cette consigne, il reconnaît le thème : dans une scène où chacun
tient son domaine, le taux monte sans qu'aucune voix soit distincte. Un taux
élevé sur une scène aux rôles très séparés se lit donc avec prudence, et c'est
au juge `voix` de le dire.

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/attribution.mjs" score \
  --cle <cle.json> --reponses <reponses.json>
```

**3. Les juges.** En parallèle (un seul message, plusieurs appels) :

- **`voix`** : donne-lui le rapport d'attribution mesuré, les répliques AVEC les
  noms, et la bible de voix. Il reporte la note mesurée telle quelle et juge le
  registre, l'oralité et la fonction.
- **`grammaire`** : donne-lui le découpage (les blocs, pas d'images), la bible
  graphique et les planches voisines. Il juge la variété, le rythme, les
  raccords et la signature.
- **`fidelite`**, seulement si le projet a des sources.

Le protocole (dossier du juge, lancement en aveugle, format de verdict, boucle)
est celui de `_juge`.

**Trois itérations au maximum, un juge frais à chaque passe.** Au-delà, livre la
meilleure version avec le verdict honnête et ce qui bloque.

## Étape 4 : les répliques sourcées

Si le projet a des sources, repère les répliques qui portent une affirmation
vérifiable, et rapproche chacune d'une source. Le lien se dit dans la
**source**, jamais dans le texte de la case (un signe tapé là s'imprimerait) :
son champ `replique` reprend la réplique concernée, son champ `plancheId`
désigne la planche.

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" sources <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" write-source <sourceId> --file lien.json
```

Ne crée pas une source par réplique : une source sert plusieurs passages. Ses
champs n'en retiennent qu'un ; consigne donc la correspondance complète
(réplique, planche, source) dans l'entrée de journal de la scène. C'est elle
que `/bd-lettrage` relira pour poser les QR codes.

## Étape 5 : le journal

Une entrée par scène. Ce qui a été tranché dans le découpage, les écarts
assumés (et pourquoi), le taux d'attribution obtenu, ce que les juges ont fait
bouger.

Un écart consigné est un choix ; le même écart non consigné sera relu comme une
négligence, par un juge ou par toi-même dans trois semaines.

## Étape 6 : livrer

Récapitule : la scène découpée sur N planches, ce qui s'y joue, le taux
d'attribution, les verdicts. Dis combien de scènes restent. Coût images : zéro,
tout est texte.

Termine par `🎉 DIALOGUES POSÉS (scène X/Y)`.

## Règles

- **Aucune image ne se génère ici.** Si la personne veut voir, renvoie vers
  `/bd-planches`. Découper est gratuit, produire ne l'est pas.
- **Une réplique qui ne déplace, ne révèle ni ne retient est du remplissage**,
  même bien écrite.
- **Ne fais jamais commenter à un personnage ce que l'image montre déjà** : en
  bande dessinée, c'est la faute la plus chère, elle paie deux fois la même chose.
- **Au-delà de 25 mots, une bulle mange sa case.** Ce n'est pas un interdit,
  c'est un prix : une tirade doit valoir sa place.
- **Un budget de planches se discute, il ne se dépasse pas en silence.** Si la
  scène n'y tient pas, dis-le et propose : couper, ou rouvrir le budget.
- Une scène purement contemplative qui fonctionne est une réussite. Une scène
  contemplative qui traîne est un problème, même si elle respecte tout.

## La suite

Annonce la suite : les planches de la scène (`/bd-planches`), ou laisse `/bd-album` enchaîner s'il t'a appelé.

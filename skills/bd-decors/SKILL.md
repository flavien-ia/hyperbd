---
name: bd-decors
description: "Les lieux de l'album, proposés dans l'univers puis dessinés selon la direction artistique. Deux passes, la même skill : avant le scénario, les lieux du monde que la bible nomme ; après, ceux que les scènes ont fait naître (un lieu qui revient sans décor), et les motifs qui doivent rester identiques. Ne propose et ne dessine que ce qui manque. Utiliser après la direction artistique, ou à la fin du scénario, quand la personne dit « les décors », « les lieux », « /bd-decors »."
argument-hint: "[projet] [--auto] [--budget <dollars>]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js et une clé d'images configurée dans l'atelier."
---

# Les lieux : là où l'histoire se passe, toujours au même endroit

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Montre l'avancement sous forme d'une courte liste à cocher.
- **Annonce toujours un coût AVANT de le dépenser.**

Les modèles refabriquent volontiers une pièce voisine mais différente, et
c'est en continuité que cela se voit : la cuisine de la planche 4 n'est plus
celle de la planche 31. Un décor récurrent se fixe donc comme un personnage :
une fiche, des références, un texte de rappel.

Pourquoi deux passes : on ne peut pas savoir avant le scénario qu'un couloir
d'hôpital revient dans quatre scènes, et dessiner d'avance des décors qui ne
serviront pas coûte de l'argent. La première passe pose les lieux du MONDE,
que la bible nomme (la ville, le lieu central) ; la seconde, ceux que le
RÉCIT a fait naître.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : reprendre le fil

```bash
S="${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs"
node "$S" docs <projet> --kind bible
node "$S" docs <projet> --kind bible-graphique
node "$S" universe <projet>       # les décors retenus, leurs images, les propositions
node "$S" nodes <projet>          # les scènes : meta.lieu, meta.decorIds
node "$S" costs <projet>
```

Si aucun accès n'est enregistré, envoie vers `/start-hyperbd` et arrête-toi.

**Sans bible graphique, arrête-toi** et envoie vers `/bd-da`.

Puis dresse la liste de ce qui manque :

- **Première passe** (aucune scène encore) : les lieux que la bible nomme et
  où l'histoire passera forcément. Trois à six, pas plus.
- **Seconde passe** (le récit existe) : pour chaque lieu (`meta.lieu`,
  `meta.decorIds`) qui revient dans **deux scènes ou plus**, a-t-il son décor
  dans l'univers, avec des références ? Et les **motifs** (un objet, un signe,
  un véhicule) qui doivent rester identiques d'une case à l'autre.

Un lieu qui ne sert qu'une fois ne se fixe pas : la case le décrit.

## Étape 1 : proposer, dans l'univers

Une fiche courte par lieu (ce qu'il est dans l'histoire, ce qui s'y joue, ce
qu'il dit du monde), et une description visuelle de trois ou quatre traits
(matières, lumière, échelle) :

```bash
node "$S" new-entry <projet> --kind decor --name "<Lieu>" \
  --snippet-file decor-<lieu>.txt --fiche-file fiche-<lieu>.md --proposition
```

Un motif est un `objet` : `--kind objet`. La personne retient ou écarte dans
l'univers, onglet Décors (ou Objets) ; reporte ses décisions comme pour les
personnages (`set-entry` avec `{ "statut": "retenu" }` ou `"ecarte"`). En
`--auto`, n'attends pas sa réponse : c'est toi qui tranches, et tu le
consignes au journal. Dans la
seconde passe, relie les scènes au décor retenu (`write-node <scène>` avec
`meta.decorIds`) : c'est ce qui le fera partir en référence.

**Une variante de lieu** se déclare quand le récit montre le même lieu sous un
autre état (le jour et la nuit, une saison, avant ou après un événement) :
sous le lieu retenu, comme la variante d'un personnage. La variante de départ
naît avec le lieu (« Par défaut ») : ne la redéclare pas.

```bash
node "$S" new-entry <projet> --kind decor --name "<Lieu> (<l'état>)" \
  --parent <id du lieu> --snippet-file decor-<lieu>-<etat>.txt
```

## Étape 2 : dessiner les retenus

La qualité s'annonce et se demande à la première génération du projet (voir
`${CLAUDE_SKILL_DIR}/../../templates/qualite.md`). Présente la liste, le
nombre d'images et le coût estimé ; en guidé, fais-la valider et attends le
oui de la personne avant la première génération payante. **En `--auto`,
`--budget` (en dollars) est OBLIGATOIRE** (sans lui, arrête-toi et
demande-le) : pas de question à chaque image, le budget donné au lancement
vaut accord et plafond, jamais dépassé. Un budget passé en guidé est lui aussi
un plafond : ne le dépasse pas, même d'une image, et si l'estimation le
dépasse, dis-le avant de commencer.

- Un décor récurrent demande **au moins deux angles** (un plan large, un
  contrechamp), dans la lumière de la DA : c'est la planche de repérage,
  tirée de la première vue validée (le parcours est décrit plus bas).
- Un motif : une seule image nette, **sur fond neutre** : elle servira de
  référence, pas d'illustration.

Le prompt : **pars de celui que l'atelier assemble** (le cadre de la DA, la
description du lieu, la consigne du geste, et les références), le même que
l'auteur voit dans l'écran de l'étape. Complète-le sans changer son
ordre : le style d'abord, le lieu ensuite.

```bash
node "$S" prompt-element <projet> <entrée> --geste angle    # un lieu : la première vue
node "$S" prompt-element <projet> <entrée> --geste angles   # un lieu : les angles, une fois la vue validée
node "$S" prompt-element <projet> <entrée> --geste motif    # un objet : une seule image suffit
```

L'atelier suit le parcours de l'auteur : pour un lieu, **la première vue**,
que l'auteur valide, **puis la planche de repérage** (plan large, contrechamp,
détail de matière) tirée de cette vue ; pour un objet, **une seule image**
validée, sans planche. Le prompt ne porte jamais le nom du lieu ni de l'objet.

Lance les essais **sur l'élément** (`--entree`, sa variante (tout lieu en a une dès sa naissance)) avec **le
geste de l'étape** : leurs images arrivent dans l'écran de cette étape.

```bash
node "$S" essai <projet> --entree <entrée> --geste angle --kind decor --label "Première vue" --prompt-file decor-<lieu>.txt --size paysage --n 2 --refs <id,id> --wait
node "$S" essai <projet> --entree <entrée> --geste angles --kind decor --label "Angles du lieu" --prompt-file decor-<lieu>-angles.txt --size paysage --n 1 --refs <id,id> --wait
node "$S" essai <projet> --entree <entrée> --geste motif --kind motif --label "Première image" --prompt-file motif-<motif>.txt --size carre --n 2 --wait
```

Puis le regard (`_vision-qa`), dont tu écris le verdict sur l'essai
(`verdict <essaiId> --texte "..."`, et `ecarter <imageId>` pour une image que
le regard refuse franchement). La personne juge dans **l'atelier de
création** : la fiche du lieu (ou de l'objet) dans l'univers ouvre l'étape en
cours, où elle valide ou écarte ; relis ses décisions avec `candidates
<projet> <entrée>` et `entry` (chaque image avec son `role`). Quand c'est toi
qui valides (en `--auto`, ou sur sa demande) : le rôle de l'étape, l'étoile
suit d'elle-même. Puis le texte de rappel :

```bash
node "$S" promote-image <imageId> --entry <entrée> --role reference   # la première vue (ou l'image d'un objet)
node "$S" promote-image <imageId> --entry <entrée> --role planche     # les angles d'un lieu
node "$S" set-entry <projet> <entrée> --file patch.json
```

## Étape 3 : livrer

Récapitule : les lieux retenus, ce qui a été dessiné, le coût réel (`costs`).
Annonce la suite :

- après la première passe, le récit (`/bd-scenario`), ou laisse `/bd-univers`
  conclure s'il t'a appelé ;
- après la seconde passe, la planche test (`/bd-planche-test`).

Termine par `🎉 LIEUX POSÉS`.

## Règles

- **Un lieu qui ne revient pas ne se fixe pas.**
- **On ne dessine pas une proposition** : seulement ce qui est retenu.
- **Trois images étoilées au plus par entrée.**
- **Le texte de rappel compte autant que l'image.**
- **Un refus du fournisseur se traite selon la doctrine commune**
  (`${CLAUDE_SKILL_DIR}/../../templates/refus.md`).
- **Rien dans la vue Scénario** : un lieu vit dans l'univers.

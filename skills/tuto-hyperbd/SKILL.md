---
name: tuto-hyperbd
description: "Le mode tuto, en miroir de l'atelier. Dit où l'on en est des quatre étapes d'accueil (harnais, clés et connexion, premier univers, premier projet : la liste cochée, l'étape courante, le geste à faire des deux côtés), active ou reprend l'accompagnement pas à pas, ou l'arrête. L'avancement est celui que l'atelier affiche dans son Guide, dérivé des mêmes données. Utiliser quand la personne dit « /tuto-hyperbd », « où j'en suis », « guide-moi », « reprends le tuto », « arrête le tuto »."
argument-hint: "[--activer | --stop]"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js et un accès à l'atelier (/start-hyperbd)."
---

# Le mode tuto : où j'en suis

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français).
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script ni de jargon technique.
- Une liste cochée, une étape mise en avant, un geste : pas un tableau de bord.

Le tuto accompagne une personne qui découvre l'atelier, en quatre étapes :
installer son harnais, ses clés et la connexion à Claude, son premier univers,
son premier projet.
Il ne vit pas ici : la liste des étapes et leurs textes viennent de l'atelier,
qui les affiche aussi dans son Guide. Les deux disent donc la même chose, au
même moment, parce qu'ils lisent le même état. Le protocole complet est dans
`${CLAUDE_SKILL_DIR}/../../templates/tuto.md`.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : l'atelier répond ?

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" me
```

En cas d'erreur : « Il faut d'abord relier l'atelier : tape `/start-hyperbd`. » Et arrête-toi.

## Étape 1 : lire le parcours

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" parcours
```

La réponse dit, pour chacune des quatre étapes : si elle est faite (dérivé des
données), ce qui manque encore (`reste`), laquelle est courante, et pour
chacune le texte de l'atelier et celui de Claude. Elle dit aussi si le tuto est
actif, arrêté (inactif : on peut le reprendre), écarté, ou terminé.

## Étape 2 : selon l'argument

- **`--stop`** : `parcours --arreter`. Le tuto est arrêté : il devient inactif, rien de plus, et se reprend quand on veut. Ce n'est pas l'écarter (cela, la personne le choisit dans l'atelier, et le Guide ne s'ouvre alors plus de lui-même). Dis que le Guide de l'atelier reste
  dans l'en-tête, et que `/tuto-hyperbd --activer` reprend.
- **`--activer`** (ou le tuto n'est pas actif et la personne veut être
  guidée) : `parcours --activer`. Puis présente comme ci-dessous.
- **Sans argument** : présente.

## Étape 3 : présenter

1. **La liste cochée** : les quatre étapes, un titre par ligne, cochée ou
   non, avec ce qui manque encore sous une étape qui n'est pas faite.
2. **L'étape courante**, mise en avant : son titre, **le lieu** (« dans
   l'atelier », « dans Claude Code », « des deux côtés »), le geste à faire,
   avec le texte `claude` de l'étape dit avec tes mots, et la commande à
   taper s'il y en a une. Si elle est bloquée
   (les clés), dis quoi faire d'abord.
3. **Une phrase sur l'atelier** : ce que le Guide y montre en ce moment
   (c'est la même étape), et où cliquer.

Si le tuto est **terminé** (les quatre étapes sont faites ; un projet créé sans
les clés ne le termine pas, il reste l'étape des clés) : dis-le, félicite en une
phrase, et donne la suite : `/bd-brief` dans le projet, puis l'univers, les
personnages, le scénario, les planches ; la documentation du processus pour le
reste.

Si le tuto est **arrêté** (avec `--stop`) ou **écarté** (la personne a choisi
« Ne plus l'ouvrir de lui-même » dans l'atelier) : présente quand même l'état, sans réactiver ; propose `--activer`
seulement si elle le demande.

## Règles

- **Une étape à la fois.** Ne déroule pas la suivante : c'est la personne qui
  tape la commande, et c'est à cela qu'elle apprend.
- **Rien ne se marque fait ici**, sauf l'installation du harnais
  (`parcours --vu g1-harnais`) quand la personne dit l'avoir installé. Le
  reste, ce sont les données.
- **Pas de `--auto`** : le tuto est un mode guidé.
- Le jeton et les clés ne s'écrivent jamais dans la conversation.

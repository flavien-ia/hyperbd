---
name: bd-status
description: "Fait le point sur une bande dessinée en cours dans l'atelier : où en est l'album planche par planche (rien, en cours, image validée, textes validés, page verrouillée), ses langues et ses versions, ce qu'il a coûté jusqu'ici, et ce qu'il reste à faire. Utiliser quand la personne dit « où on en est », « /bd-status », « fais le point sur l'album », « combien ça a coûté », ou avant de reprendre le travail après une pause."
argument-hint: "[projet] (nom d'adresse ou titre ; par défaut le seul projet, ou on demande)"
compatibility: "Agent Skills standard (Claude Code ou Codex). Nécessite Node.js."
---

# Où en est l'album

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français). Cela vaut pour tout : questions, avancement, confirmations, résumés, erreurs.
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script (`*.mjs`), de chemin interne ou de jargon : décris ce que tu fais en clair.
- Un point d'étape se lit d'un coup d'œil : des chiffres, une phrase, pas un tableau de bord.

## Rules of use

- **The source of truth.** For each piece of data, say which tool holds the reference and read it there, never in a copy and never from memory. When that tool cannot be reached, say so and stop instead of answering from elsewhere.
- **A result with its proof.** Announce a result with what proves it: where it was read, when, and the figure or the line itself. Never say that something is done or checked without it.

## Étape 0 : l'atelier est-il relié ?

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" me
```

En cas d'erreur, dis simplement que l'atelier n'est pas encore relié et envoie vers `/start-hyperbd`. Ne poursuis pas sans lien.

## Étape 1 : de quel projet parle-t-on ?

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" projects
```

- Aucun projet : dis-le, nomme `/new-bd`, qui en crée un, et arrête-toi là.
- Un seul projet : c'est celui-là, ne demande rien.
- Plusieurs, et un argument est fourni : prends celui dont le nom d'adresse ou le titre correspond.
- Plusieurs, sans argument : demande lequel, en les listant par titre.

## Étape 2 : lire l'album et les coûts

Avant la première planche, l'album n'a rien à montrer : c'est l'état du
parcours qu'il faut dire. Lis aussi le début :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" docs <projet>        # un brief ? une bible ? une bible graphique ?
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" universe <projet>    # une direction artistique principale, des personnages retenus ?
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" nodes <projet>       # des scènes, et combien de validées ?
```

et nomme **l'étape suivante**, une seule : pas de brief, `/bd-brief` ; pas
de bible, de direction artistique, de personnages ou de lieux, `/bd-univers`
(il reprend à l'étape qui manque) ; pas de scène validée, `/bd-scenario` ;
des scènes validées sans planche, `/bd-planche-test` tant qu'aucune planche
test n'est validée, ensuite `/bd-album` (qui exige cette planche test).

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" planches <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" costs <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" locales <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" versions <projet>
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" retours <projet>
```

Une planche passe par quatre états, et c'est **le plus bas qui compte** : une planche dont l'image est validée mais dont les textes ne sont pas validés reste « en cours de lettrage ».

| Ce que disent les données | Ce que ça veut dire |
|---|---|
| aucune image | rien n'a encore été dessiné |
| des générations, rien de validé | on cherche encore la bonne image |
| image validée, lettrage non validé | l'image est trouvée, les textes restent à valider |
| lettrage validé | la planche est finie |

Une planche finie peut en plus être **verrouillée** (`lettrageVerrouille`) :
la personne a posé le cadenas, plus rien n'y bouge. Compte-les : c'est ce qui
est acquis pour de bon.

Désigne les planches par leur numéro d'atelier (`numero` : « 01 », « 12 »),
celui que la personne voit à l'écran. Les blocs `separator` sont les
chapitres, pas des planches : compte-les à part. La `couverture` et la
`quatrieme`, quand l'album en a, sont des pages à part elles aussi : dis si
elles existent et où elles en sont (mêmes états qu'une planche), sans les
compter dans les planches. Une couverture à plat (`aPlat`) porte sa
quatrième : dis-le, avec la largeur de son dos.

**Les langues** : pour chacune, combien de planches sont traduites, combien
en retard sur le texte source (une réplique source corrigée depuis), combien
validées. **Les versions** : la dernière version figée, s'il y en a une, et
ce qui a bougé depuis.

**Les retours des relecteurs** (`retours`) : ceux qui ne sont pas encore
traités, posés depuis un lien de lecture ou dans l'atelier. La réponse donne
leur nombre (`nonTraites`) et, pour chacun, sa planche (`plancheId`), son
texte, son auteur, d'où il vient (`source`) et la version qu'on lisait
(`version`). Compte-les par planche, désignée par son numéro d'atelier (celui
que `planches` donne pour ce `plancheId`). Tu les lis, tu ne les marques pas
traités : cela se fait dans l'atelier.

**Les refus.** Chaque planche porte sa dernière génération
(`derniereGeneration`) : quand son `status` est `error`, la raison
(`errorReason`) dit ce qui s'est passé, `erreur.conduite` ce qu'il faut en
faire et, pour un refus de sécurité, `erreur.motifs` ce qui a déplu (dis-les :
« refusée pour violence »). La doctrine est celle de
`${CLAUDE_SKILL_DIR}/../../templates/refus.md`. Relève-les :

| `errorReason` | Ce que tu dis |
|---|---|
| `refus_securite` | « refusée par le filtre de sécurité : à reformuler » (et vers `/bd-planches`) |
| `credit_epuise` | « le compte OpenAI n'a plus de crédit : rien ne se génèrera avant un rechargement » |
| `plafond_facturation` | « plafond de dépense OpenAI atteint : à relever, ou attendre le mois suivant » |
| `cle_refusee` | « la clé OpenAI est refusée : à retirer puis recoller dans Mon compte, onglet Clés API » |
| `limite_debit`, `autre` | « un échec passager : à relancer » |

Un crédit épuisé, un plafond ou une clé refusée valent pour TOUT l'album, pas
pour une planche : dis-le une fois, en tête, plutôt que planche par planche.

## Étape 3 : présenter

Donne, dans cet ordre :

1. **Une phrase d'état** : « 62 planches, 41 finies, 12 en cours de lettrage, 9 à dessiner. »
2. **Ce qui a coûté** : le total, et la part encore en cours s'il y en a une (une génération en cours n'est qu'une estimation, dis-le).
3. **Les prochaines planches à traiter** : les 3 à 5 premières dans l'ordre de l'album qui ne sont pas finies, avec ce qui leur manque.
4. **S'il y a des retours de relecteurs non traités**, signale-le : combien, et sur quelles planches. C'est du travail en attente que les chiffres ne montrent pas.
5. **Les planches refusées ou arrêtées**, avec leur raison en clair et ce qu'il faut faire (voir « Les refus » plus haut). Une planche refusée par le filtre ne se compte pas « à dessiner » comme les autres : elle demande une reformulation, et le dire évite de la relancer telle quelle.

Reste factuel et court. Si l'album est terminé, dis-le franchement et propose la suite : les numéros de page, figer une version, agrandir les images, sortir le master (`/bd-album` les enchaîne).

## Règles

- Ne recalcule jamais un coût toi-même : celui de l'atelier fait foi, il vient des factures réelles du modèle.
- Ne présente pas une estimation comme un montant facturé.
- Si une génération traîne en « en cours » depuis très longtemps, signale-la : elle a peut-être échoué sans être marquée.

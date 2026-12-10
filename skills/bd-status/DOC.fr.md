# /bd-status

Fait le point sur une bande dessinée en cours dans l'atelier : où en est l'album planche par planche, ses langues et ses versions, ce qu'il a coûté jusqu'ici, et ce qu'il reste à faire.

## Quand l'utiliser

Quand tu veux savoir où tu en es, ce que l'album a coûté, ou avant de reprendre le travail après une pause. Tu peux aussi dire « où on en est », « fais le point sur l'album » ou « combien ça a coûté ».

Tu peux nommer le projet en la lançant, par son titre ou par le nom qui figure dans son adresse. Sans nom, si tu n'as qu'un projet, c'est celui-là ; si tu en as plusieurs, Claude te demande lequel, en les listant par titre.

## Comment ça se passe

1. **L'atelier est-il relié ?** Claude vérifie qu'il a accès à ton atelier. Sinon, il te le dit et te renvoie vers `/start-hyperbd`. Il ne poursuit pas sans ce lien.

2. **Le projet** : aucun projet, Claude te le dit, te renvoie vers `/new-bd`, qui en crée un, et s'arrête là. Un seul projet, c'est celui-là, sans question. Plusieurs et tu en as nommé un : celui dont le titre ou le nom d'adresse correspond. Plusieurs et tu n'as rien précisé : Claude te demande lequel.

3. **Le début du parcours** : avant la première planche, l'album n'a rien à montrer, et c'est l'avancement du parcours que Claude te dit. Il regarde s'il y a un brief, une bible, une bible graphique, une direction artistique principale, des personnages retenus, des scènes, et combien sont validées. Puis il nomme l'étape suivante, une seule :
   - pas de brief : `/bd-brief` ;
   - pas de bible, de direction artistique, de personnages ou de lieux : `/bd-univers`, qui reprend à l'étape qui manque ;
   - pas de scène validée : `/bd-scenario` ;
   - des scènes validées sans planche : `/bd-planche-test` tant qu'aucune planche test n'est validée, ensuite `/bd-album`, qui exige cette planche test.

4. **L'album et ses coûts** : Claude lit les planches, les coûts, les langues, les versions et les retours des relecteurs.

   Une planche passe par quatre états, et c'est le plus bas qui compte :
   - aucune image : rien n'a encore été dessiné ;
   - des générations, mais rien de validé : on cherche encore la bonne image ;
   - une image validée, des textes pas encore validés : l'image est trouvée, la planche reste « en cours de lettrage » ;
   - des textes validés : la planche est finie.

   Une planche finie peut en plus être verrouillée : tu y as posé le cadenas, plus rien n'y bouge. Claude les compte : c'est ce qui est acquis pour de bon.

   Les planches sont désignées par leur numéro d'atelier (« 01 », « 12 »), celui que tu vois à l'écran. Les chapitres ne sont pas des planches et sont comptés à part. La couverture et la quatrième, quand l'album en a, sont aussi des pages à part : Claude te dit si elles existent et où elles en sont, sans les compter dans les planches. Une couverture à plat porte sa quatrième : Claude te le dit, avec la largeur de son dos.

   Pour chaque langue, Claude te dit combien de planches sont traduites, combien sont en retard sur le texte d'origine (une réplique corrigée depuis la traduction) et combien sont validées. Pour les versions, il te dit la dernière version figée, s'il y en a une, et ce qui a bougé depuis.

   Il lit aussi les retours des relecteurs qui ne sont pas encore traités, posés depuis un lien de lecture ou dans l'atelier : leur nombre et, pour chacun, sa planche, son texte, son auteur, d'où il vient et la version qu'on lisait. Il les compte par planche. Il les lit seulement : marquer un retour comme traité se fait dans l'atelier.

   Il relève aussi les planches dont la dernière génération a échoué, avec la raison :
   - refusée par le filtre de sécurité : elle est à reformuler, avec `/bd-planches`. Claude te dit ce qui a déplu (par exemple « refusée pour violence ») ;
   - ton compte OpenAI n'a plus de crédit : rien ne se génèrera avant un rechargement ;
   - ton plafond de dépense OpenAI est atteint : il faut le relever, ou attendre le mois suivant ;
   - ta clé OpenAI est refusée : il faut la retirer puis la recoller dans « Mon compte », onglet « Clés API » ;
   - un échec passager : la génération est à relancer.

   Un crédit épuisé, un plafond atteint ou une clé refusée valent pour tout l'album, pas pour une planche : Claude te le dit une fois, en tête, plutôt que planche par planche.

5. **Le point** : il est donné dans cet ordre.
   - une phrase d'état, par exemple « 62 planches, 41 finies, 12 en cours de lettrage, 9 à dessiner » ;
   - ce que l'album a coûté : le total, et la part encore en cours s'il y en a une. Une génération en cours n'est qu'une estimation, et Claude te le dit ;
   - les prochaines planches à traiter : les 3 à 5 premières, dans l'ordre de l'album, qui ne sont pas finies, avec ce qui leur manque ;
   - les retours de relecteurs non traités, s'il y en a : combien, et sur quelles planches. C'est du travail en attente que les chiffres ne montrent pas ;
   - les planches refusées ou arrêtées, avec leur raison en clair et ce qu'il faut faire. Une planche refusée par le filtre ne se compte pas « à dessiner » comme les autres : elle demande une reformulation, et le dire évite de la relancer telle quelle.

   Si l'album est terminé, Claude te le dit franchement et te propose la suite : les numéros de page, figer une version, agrandir les images, sortir le master d'impression, que `/bd-album` enchaîne.

Le point reste court et factuel : des chiffres et une phrase, pas un tableau de bord. Les coûts sont ceux de l'atelier, qui viennent des factures réelles : Claude ne les recalcule jamais lui-même, et ne présente pas une estimation comme un montant facturé. Si une génération reste « en cours » depuis très longtemps, il te la signale : elle a peut-être échoué sans être marquée.

## Ce que ça crée pour vous

- Un point d'étape dans la conversation : l'état de l'album, son coût, les prochaines planches, les retours de relecteurs en attente, ce qui bloque
- L'étape suivante, nommée avec sa commande

Cette commande lit et rend compte : elle ne dessine rien, ne valide rien et ne relance rien.

## Prérequis

- Node.js sur ton ordinateur
- L'atelier relié à Claude Code (sinon Claude te renvoie vers `/start-hyperbd`)
- Un projet dans l'atelier (sans projet, Claude te renvoie vers `/new-bd`)

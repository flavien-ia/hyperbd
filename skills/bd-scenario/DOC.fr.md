# /bd-scenario

Construit le récit de ton album dans la vue Scénario de l'atelier : les chapitres et les scènes dans leur ordre, puis un audit de cohérence, un pitch d'une page à valider et le relevé de ce qui manque encore à l'univers.

## Quand l'utiliser

Après l'univers (`/bd-univers`), quand les personnages ont leur fiche (et souvent leur visage) et que la direction artistique est posée. Tu peux aussi dire « écris le scénario » ou « on structure l'histoire ».

Sans personnages retenus dans l'univers, la skill s'arrête et t'envoie vers `/bd-univers` (ou `/bd-perso`) : un récit s'écrit pour des gens.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher, scène par scène quand il écrit. Le travail se fait dans la vue Scénario, à deux endroits : le fil du récit, où les chapitres et les scènes se rangent dans l'ordre, et l'établi, où l'on pose les idées qui ne sont pas encore mûres.

1. **Le point de départ** : Claude relit le brief, la bible, les scènes déjà posées, l'établi, l'univers, le format visé pour l'album et le journal. Le journal compte autant que la bible : il dit ce qui a été écarté et pourquoi, pour ne pas te ressortir une idée abandonnée.
2. **La charpente** : Claude propose 2 ou 3 découpages en chapitres franchement différents, posés sur l'établi en un groupe nommé « Découpages », une carte par découpage. Chacun tient en quelques lignes : ce que chaque chapitre fait, et sur quoi il bascule. Ils sont jugés sur leur dramaturgie, puis tu tranches. Les découpages écartés sont marqués comme tels, leur raison est notée au journal ; le retenu devient les chapitres du fil, et sa carte quitte l'établi.
3. **Les scènes** : Claude pose les chapitres et les scènes dans le fil, dans l'ordre. Elles arrivent en propositions (en pointillé, avec Retenir et Écarter sur la carte). Ce que tu réordonnes ou déplaces d'un chapitre à l'autre, à la souris, fait foi : Claude relit le fil avant d'écrire. Les idées de scène pas encore mûres, les alternatives et les bouts de dialogue trouvés en route vont sur l'établi ; ce qui en est retenu passe ensuite dans le fil. Chaque scène porte, dès sa création :
   - un titre qui dit ce qui s'y passe, pas ce qu'elle signifie ;
   - un synopsis de deux lignes (1000 signes au plus), qu'on lit sur sa carte dans le fil ;
   - son lieu ;
   - sa date dans la fiction, si elle en a une : une année, un mois et une année, ou un jour précis, jamais une date en phrase libre (« le soir du discours ») ;
   - son budget de planches ;
   - son casting, c'est-à-dire qui joue dans la scène, parmi les personnages retenus dans l'univers ;
   - ses décors, quand ils sont retenus dans l'univers (un lieu qui n'y est pas encore s'écrit simplement, et sera relevé à la fin) ;
   - si c'est utile, les fils du récit qui la traversent (l'intrigue principale, l'arc d'un personnage), ce qui te donne une lecture du récit par fil.
4. **Le budget** : il se pose scène par scène et se somme. Le total doit tomber sur le format visé, réglé au brief : l'en-tête du fil affiche les deux nombres, en rouge quand le total déborde. S'il déborde, Claude te le dit, chiffres à l'appui : il faut couper ou fusionner des scènes maintenant. S'il n'y a pas de format visé, il le règle avec toi. Le budget compte des planches de l'atelier : une planche est toujours une double page, elle vaut deux pages imprimées, et Claude te le précise en annonçant le total.
5. **La mise en scène** : pour chaque scène, Claude écrit qui est là, ce qui s'y passe, ce que ça déplace et l'atmosphère, en étant précis sur les gestes et les lieux, sans décrire les cases (ce sera le temps suivant). Une scène porte aussi des notes (ce qu'elle doit faire, ce qui reste à trancher) et des répliques d'esquisse. Ces répliques d'esquisse ne vivent que tant que la scène n'a pas de planche : dès qu'elle est découpée, l'atelier n'affiche plus que le texte lettré sur ses planches, et c'est lui qu'on corrige. Quand c'est utile, Claude ajoute des notes de direction artistique (ce qu'il faut voir, ce qu'il ne faut pas montrer) et la raison d'être de la scène : une scène qui ne sait pas dire pourquoi elle existe se coupe ou se fusionne.
6. **Les rappels** : Claude relie ce qui est installé à ce qui le paie plus tard. Dans le fil, un rappel se dessine en arc au-dessus des deux cartes, avec un libellé qui dit le fil (« la promesse tenue trop tard »). Il vérifie ensuite les deux défauts symétriques : une promesse non tenue, et quelque chose qui tombe du ciel. Il ajoute aussi un lien de tension quand une scène charge une relation, et un lien de cause quand une scène en entraîne une autre.
7. **Les documents du monde** : si ton univers a des forces qui s'affrontent, Claude écrit leurs textes (manifeste, article, rapport, chanson, débat), dont la forme même incarne la thèse de leur camp. Chacun va dans l'atelier avec, en tête, ce qu'il est : sa nature, sa date dans la fiction, et comment il apparaîtra dans l'album.
8. **L'audit** : plusieurs relecteurs travaillent en parallèle, un par chapitre. Chacun vérifie les dates et les âges, les noms, les mécaniques du monde, les arcs, les rappels, et la fidélité au message si ton projet a une source. Claude rassemble les écarts, corrige, puis fait passer une relecture de cohérence sur l'ensemble.
9. **Le pitch** : Claude écrit le pitch d'une page (la prémisse, la distance, les personnages, la promesse faite au lecteur, ce que l'album fera de son sujet). C'est le document qu'on soumet, et il te demande de le valider : c'est le jalon qui engage la suite (la planche test et les planches coûtent de l'argent, le scénario non). Dès que tu le valides, chaque chapitre et chaque scène encore en proposition passe en validé. Ce n'est pas une formalité : `/bd-dialogues` ne découpe que des scènes validées, et `/bd-album` ne produit que celles-là. Une scène que tu veux encore discuter reste en discussion, et Claude te le dit. Il range ensuite l'établi et te dit ce qui y reste, s'il y reste quelque chose.
10. **Le relevé** : un récit invente en route. Avant de te rendre la main, Claude vérifie que chaque personnage qui joue dans une scène est retenu dans l'univers, avec sa fiche (pour un personnage secondaire, la fiche courte suffit) et des images de référence, que personne n'est nommé dans un synopsis ou une réplique d'esquisse sans être au casting, et que chaque lieu qui revient dans deux scènes ou plus a son décor dans l'univers, avec des références. Il liste ce qui manque et te propose de le compléter tout de suite, avec `/bd-perso` pour les personnages et `/bd-decors` pour les lieux. C'est toi qui décides.
11. **La fin** : le compte des scènes, le budget total face au format visé, le relevé, puis la suite : compléter ce qui manque (`/bd-perso`, `/bd-decors`), puis la planche test (`/bd-planche-test`).

Tout du long, Claude traite le budget comme un engagement, pas comme une estimation. Une scène qui ne déplace rien se coupe, se fusionne, ou s'assume comme une respiration (et il le dit). Et il cherche activement deux scènes qui feraient le même travail.

Tu peux nommer le projet en lançant la commande. Avec l'option `--auto`, Claude tranche lui-même entre les découpages, écrit le pitch et te signale qu'il attend ta lecture, passe les chapitres et les scènes en validé dès que l'audit est passé, et enchaîne de lui-même sur ce qui manque à l'univers.

## Ce que ça crée pour vous

- Dans le fil du récit : les chapitres et les scènes dans leur ordre, validés, chacune avec son synopsis, ses personnages, ses lieux, son budget et sa mise en scène
- Les rappels entre les scènes, et les liens de tension et de cause
- Les documents du monde, s'il y en a
- Le pitch d'une page, lisible dans le Dossier de l'atelier
- Un établi rangé : ce qui a été retenu est passé dans le fil, le reste est écarté ou a reçu sa réponse
- Au journal : les découpages écartés avec leur raison, les validations, la signature du pitch
- Le relevé des personnages et des lieux qui manquent encore à l'univers

Ce qui n'est pas fait :

- Les dialogues définitifs ne sont pas écrits : ils naissent avec le découpage, case par case, avec `/bd-dialogues`. Ici, seulement des répliques d'esquisse
- Les cases ne sont pas décrites, et aucune planche n'est créée
- Aucune image n'est générée

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- Des personnages retenus dans l'univers (sinon `/bd-univers` ou `/bd-perso`)
- Un format visé pour l'album, réglé au brief (sinon Claude le règle avec toi)
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

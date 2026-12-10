# /bd-audit

Passe ton album entier au crible, par lots relus en parallèle, pour trouver ce qui ne tient plus (dates, noms, règles du monde, arcs, rappels, fidélité aux sources), le corriger dans l'atelier et noter ce qui a été corrigé.

## Quand l'utiliser

À tout moment. C'est recommandé avant la planche test et avant toute production. Tu peux aussi le demander avec tes mots : « vérifie tout », « est-ce que ça tient ».

Un récit long se contredit sans que personne ne s'en aperçoive : l'auteur se souvient de ce qu'il voulait écrire, pas de ce qu'il a écrit. Un lecteur, lui, n'a que le texte, et il compte les années.

Ce que tu peux préciser en la lançant :

- **Le projet** : l'album concerné.
- **Le mode automatique** (`--auto`) : Claude applique lui-même les corrections factuelles et sans ambiguïté, et laisse tout le reste en liste.

## Comment ça se passe

1. **La matière** : si aucun accès à l'atelier n'est enregistré, Claude t'envoie vers `/start-hyperbd` et s'arrête. Sinon, il rassemble le récit (les chapitres, les scènes et leurs liens), les planches, les documents du projet (le brief, la bible, la bible graphique, la bible de voix), l'univers (les personnages, leurs variantes, les décors), le journal et les sources s'il y en a. Pour une scène déjà découpée, le texte relu est celui qui est lettré sur ses planches, celui qu'on imprime, et non le script des cases, qui n'a été que le brouillon du découpage. Le journal est la pièce la plus importante : il porte tes arbitrages. Une « incohérence » qu'une décision du journal explique n'en est pas une.
2. **Le découpage en lots** : un lot par chapitre, plus un lot pour les annexes (les bibles, l'univers, les sources). Les lots ne se recouvrent pas, et chacun reçoit en plus les bibles et le journal en entier, qui servent de référence.
3. **La relecture en parallèle** : chaque lot est confié à un relecteur qui ne voit que son lot. Tous cherchent les mêmes choses : cinq toujours, une sixième si le projet a des sources.
   - Les dates et les âges : les durées annoncées s'additionnent-elles ? Un personnage a-t-il l'âge qu'il devrait avoir, compte tenu des ellipses ? Un événement daté est-il compatible avec ce qu'on en dit ailleurs ?
   - Les noms et les orthographes : un même lieu, une même personne, une même organisation s'écrivent-ils de la même façon partout ? C'est le cas le plus fréquent, et le plus visible à la lecture.
   - Les mécaniques et leurs coûts : si le monde a des règles (une technologie, un pouvoir, une économie, une contrainte), sont-elles appliquées de la même façon partout ? Une règle qui coûte quelque chose la première fois et rien la deuxième détruit la tension après coup.
   - Les arcs : chaque personnage principal finit-il ailleurs qu'il n'a commencé ? Le changement est-il montré quelque part, ou seulement affirmé à la fin ?
   - Les rappels : quelque chose est mis en place et ne resservira jamais, ou quelque chose est convoqué comme si on le connaissait, sans que rien ne l'ait préparé.
   - La fidélité aux sources, seulement si le projet en a : ce que l'album affirme est-il soutenu par ce que les sources disent ? Les affirmations sans source sont signalées, comme les sources dont l'album force le propos.

   Chaque relecteur rend une liste précise : le point exact (la scène, le document, l'entrée), le type de problème, sa gravité (bloquant, à corriger, à surveiller) et ce qu'il propose.
4. **La consolidation** : Claude retire les doublons (une incohérence est par nature à deux endroits), écarte ce que le journal explique, classe par gravité puis par coût de correction, et te présente ce qui bloque, ce qui se corrige et ce qui se surveille.
5. **Les corrections** : en mode guidé, Claude te les propose une par une, groupées par nature. En mode automatique, il applique ce qui est factuel et sans ambiguïté (des orthographes, des dates qui découlent d'un calcul) dans les bibles, les fiches, le récit et les scripts pas encore lettrés, et laisse tout le reste en liste. Quand une correction touche un fait qui vit à plusieurs endroits (un nom, une date, une règle), il corrige partout et note la liste des endroits.
6. **La trace au journal** : ce qui a été audité, ce qui a été trouvé, ce qui a été corrigé, et une ligne « Propagé : » qui énumère tous les endroits touchés par une même correction. C'est elle qui évite qu'un audit suivant redécouvre la moitié du travail.
7. **Le récapitulatif** : combien de lots, ce qui bloquait, ce qui a été corrigé, ce qui reste ouvert et pourquoi. Si rien ne bloque, l'audit est passé ; sinon Claude te donne la liste de ce qui bloque, sans emballage.

**Ce que Claude ne corrige pas sans toi.**

- Une réplique déjà lettrée ne se réécrit qu'à ta demande, même en mode automatique : Claude te propose la correction exacte, et elle reste dans la liste. Une fois que tu l'as acceptée, elle se fait dans le lettrage, et la réplique corrigée garde sa bulle et sa place.
- Une planche verrouillée ne se corrige pas depuis l'audit : son cadenas protège une page finie. Claude la met dans la liste avec la correction exacte à faire, et te dit qu'il faut d'abord ouvrir le cadenas, dans la vue Lettrage de l'atelier.
- Un fait ne se corrige jamais sans source : c'est la bible qui tranche. Si la bible est muette, c'est une décision d'auteur : Claude te la signale, il ne la prend pas.
- Le style n'est pas refait : un audit signale et corrige des faits. Si une scène est mal écrite, c'est un autre travail.

Si l'album est traduit, corriger le texte source met ses traductions en retard : Claude te le signale, et `/bd-traduire` les rattrape.

Un audit qui ne trouve rien est suspect, et Claude te le dit : soit l'album est vraiment propre, soit le découpage en lots était trop grossier. Et la gravité n'est pas la fréquence : une seule date fausse peut casser un chapitre, alors que vingt variations d'orthographe agacent sans rien casser.

## Ce que ça crée pour vous

- La liste consolidée de ce qui ne tient pas, classée : ce qui bloque, ce qui se corrige, ce qui se surveille
- Les corrections appliquées dans l'atelier : dans les bibles, les fiches, le récit et les scripts pas encore lettrés, partout où le fait corrigé apparaît
- La liste de ce qui reste ouvert et pourquoi, dont les corrections de répliques lettrées et de pages verrouillées qui attendent ta décision
- Une entrée de journal : ce qui a été audité, trouvé, corrigé, et la ligne « Propagé : »

Ce qui n'est pas fait : aucune réplique lettrée n'est réécrite sans ta demande, aucune page verrouillée n'est modifiée, aucun fait n'est tranché à ta place quand la bible est muette, et le style n'est pas retouché.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur
- Aucune étape précédente n'est exigée : l'audit se lance à tout moment

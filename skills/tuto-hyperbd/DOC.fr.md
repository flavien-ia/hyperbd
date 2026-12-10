# /tuto-hyperbd

Te dit où tu en es des quatre étapes d'accueil de l'atelier, et active, reprend ou arrête l'accompagnement pas à pas.

## Quand l'utiliser

Quand tu découvres l'atelier et que tu veux savoir où tu en es, te faire guider d'une étape à la suivante, reprendre le tuto ou l'arrêter. Tu peux aussi dire « où j'en suis », « guide-moi », « reprends le tuto », « arrête le tuto ».

Le tuto couvre quatre étapes : installer ton harnais, tes clés et la connexion à Claude, ton premier univers, ton premier projet. Il ne vit pas dans Claude : la liste des étapes et leurs textes viennent de l'atelier, qui les affiche aussi dans son Guide. Les deux disent donc la même chose au même moment.

Trois façons de la lancer :

- `/tuto-hyperbd` seul : Claude te présente où tu en es.
- `/tuto-hyperbd --activer` : Claude active l'accompagnement, ou le reprend là où tu en étais, puis te présente où tu en es.
- `/tuto-hyperbd --stop` : Claude arrête l'accompagnement.

Avant, l'atelier doit être relié à Claude Code, ce que fait `/start-hyperbd`.

## Comment ça se passe

1. **L'atelier répond-il ?** Claude vérifie qu'il a accès à ton atelier. Sinon, il te dit de taper `/start-hyperbd` et s'arrête.
2. **La lecture du parcours** : Claude lit dans l'atelier, pour chacune des quatre étapes, si elle est faite, ce qui manque encore, et laquelle est l'étape courante. Il lit aussi si le tuto est actif, arrêté, écarté ou terminé. Rien n'est compté par Claude : une étape est faite quand les données de l'atelier le disent.
3. **Ta demande** :
   - avec `--stop`, le tuto est arrêté : il devient inactif et tu le reprends quand tu veux (ce n'est pas l'écarter, ce que tu choisis dans l'atelier). Claude te dit que le Guide de l'atelier reste dans son en-tête, et que `/tuto-hyperbd --activer` le reprend ;
   - avec `--activer`, ou si le tuto n'est pas actif et que tu demandes à te faire guider, le tuto est activé, puis Claude te présente l'état ;
   - sans rien, Claude te présente l'état.
4. **La présentation** : trois temps, pas un tableau de bord.
   - la liste cochée : les quatre étapes, un titre par ligne, cochée ou non, avec ce qui manque encore sous une étape qui n'est pas faite ;
   - l'étape courante, mise en avant : son titre, le lieu où elle se fait (dans l'atelier, dans Claude Code, ou des deux côtés), le geste à faire, et la commande à taper s'il y en a une. Si elle est bloquée (les clés), il dit quoi faire d'abord ;
   - une phrase sur l'atelier : ce que son Guide montre en ce moment (c'est la même étape), et où cliquer.
5. **Si le tuto est terminé** (les quatre étapes sont faites ; un projet créé sans les clés ne le termine pas, il reste l'étape des clés) : Claude te le dit, te félicite en une phrase et te donne la suite : `/bd-brief` dans le projet, puis l'univers, les personnages, le scénario, les planches, et la documentation du processus pour le reste.
6. **Si le tuto est arrêté ou écarté** (tu l'as arrêté avec `--stop`, ou tu as choisi « Ne plus l'ouvrir de lui-même » dans l'atelier) : Claude te présente quand même l'état, sans le réactiver. Il ne propose de l'activer que si tu le demandes.

Claude ne déroule jamais deux étapes d'un coup : c'est toi qui tapes la commande suivante, et c'est à cela que tu apprends. Le tuto est un mode guidé, il n'a pas de mode automatique.

## Ce que ça crée pour vous

- Un point d'étape : la liste cochée des quatre étapes, l'étape courante et le geste à faire
- Le tuto activé, repris ou arrêté, selon ce que tu as demandé
- L'étape « installer ton harnais » marquée faite, si tu dis à Claude que tu l'as installé : c'est la seule qui se marque à la main

Ce qui n'est pas fait :

- Claude ne fait pas l'étape à ta place et n'enchaîne pas sur la suivante
- Les autres étapes ne se cochent pas ici : elles se cochent d'elles-mêmes quand l'atelier constate qu'elles sont faites
- Ni le jeton ni les clés ne s'écrivent dans la conversation

## Prérequis

- Node.js sur ton ordinateur
- Un accès à l'atelier, mis en place par `/start-hyperbd`

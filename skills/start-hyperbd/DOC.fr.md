# /start-hyperbd

Prépare tout, une seule fois, pour travailler avec HyperBD : ton ordinateur, le lien entre Claude Code et l'atelier, puis tes clés, expliquées une par une.

## Quand l'utiliser

Juste après avoir installé le plugin, avant ta première bande dessinée. Tu peux aussi dire « installe HyperBD », « prépare tout » ou « on commence ».

Tu la relances telle quelle si une installation s'est arrêtée en route : elle reprend ses vérifications depuis le début et passe ce qui est déjà en place.

Cette commande n'a pas de mode automatique : elle est faite de gestes qui ne reviennent qu'à toi (créer un jeton, renseigner tes clés).

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Node.js** : Claude vérifie que Node.js est sur ton ordinateur, en version 18 ou plus. C'est le programme dont le harnais a besoin pour parler à l'atelier. S'il est là, on passe à la suite. S'il manque, rien ne s'installe sans ton accord :
   - Claude regarde d'abord ce qui est déjà là (regarder ne change rien à ton ordinateur) ;
   - il te montre la commande exacte qu'il va lancer, et te dit en une phrase ce qu'elle fait et d'où elle télécharge ;
   - il attend ton oui. Sans oui, il n'installe rien : il te donne la commande pour que tu la lances toi-même si tu préfères, et s'arrête là.

   Sur Windows, l'installation passe par winget, l'installateur de Microsoft. Sur macOS, elle passe par Homebrew. Si cet installateur manque lui-même, son installation t'est demandée à part, avant celle de Node.js. Sur macOS, l'installation de Homebrew demande le mot de passe de ta session : c'est toi qui le tapes, jamais Claude. Celle de Node.js ajoute, si elle n'y est pas déjà, une ligne à un réglage de ton terminal pour que Homebrew soit retrouvé ensuite, et Claude te le dit avant. Sur Linux, Node.js s'installe par le gestionnaire de paquets de ta distribution, ou depuis le site de Node.js.

   Si l'installation automatique de winget échoue, Claude te dit de l'installer à la main (App Installer, dans le Microsoft Store), puis de relancer `/start-hyperbd`. Si Node.js ne répond toujours pas après son installation, Claude t'explique ce qui a été tenté et te demande de fermer et rouvrir Claude Code, puis de relancer `/start-hyperbd`.

2. **L'atelier** : Claude regarde s'il a déjà un accès à ton atelier. Si oui, il te dit à quel compte il appartient et passe aux clés. Sinon, il lui faut un jeton d'accès, que tu crées toi-même :
   - tu ouvres « Mon compte » dans l'atelier, onglet « Clés API » ;
   - dans « Jetons d'API », tu cliques « Créer un jeton » (tu le nommes par exemple « Claude Code », et tu gardes les trois droits cochés : Lire, Écrire, Générer) ;
   - tu le copies et tu le colles dans la conversation. Il ne sera plus affiché ensuite.

   C'est le seul moment où quelque chose de secret se colle dans la conversation, et Claude te le dit. Il te dit aussi que le jeton restera dans l'historique de la conversation : c'est pour cela qu'on en crée un exprès pour Claude Code, que tu révoques d'un clic. Si tu préfères qu'il ne passe jamais par la conversation, tu peux le taper toi-même dans un terminal, comme le propose `/bd-connect`.

   Le jeton est vérifié avant d'être enregistré, dans ton dossier personnel. S'il est refusé, c'est le plus souvent qu'il a été tronqué à la copie : Claude te propose de recommencer.

   Claude vérifie aussi les droits de ton jeton. Il en faut trois pour tout le métier : lire l'atelier, écrire (les textes, le scénario, le lettrage, lancer les exports) et générer (dessiner, retoucher, agrandir une image). Un jeton créé sans le droit de générer suffit pour écrire un scénario, pas pour produire : Claude te le dit tout de suite, et te propose d'en créer un avec les trois droits plutôt que de le découvrir au premier dessin.

3. **Les clés** : l'atelier dit lesquelles sont déjà en place. Pour chaque clé absente, Claude t'explique à quoi elle sert, ce qu'elle coûte et comment l'obtenir. Puis c'est toi qui la colles dans « Mon compte », onglet « Clés API » : tu cliques sur la carte du service pour l'ouvrir, tu colles la clé, puis « Vérifier et enregistrer ». Le mode d'emploi détaillé est aussi écrit dans chaque carte, une fois ouverte (« Comment obtenir la clé »). Tu dis à Claude quand c'est fait, et il revérifie.

   Les clés ne passent jamais par la conversation : « Mon compte » les vérifie auprès de leur service, les chiffre et ne les réaffiche jamais, alors que dans la conversation elles resteraient en clair dans l'historique. Claude ne te demande jamais la valeur d'une clé. Si tu en colles une quand même, il ne la répète pas, ne l'utilise pas et ne l'écrit nulle part : il te dit que sa place est « Mon compte », et que tu peux la régénérer chez le fournisseur si tu préfères qu'elle ne reste pas dans l'historique.

   Les quatre clés :
   - **OpenAI** (indispensable pour dessiner) : elle sert à générer les images des planches, des personnages et des décors. Elle est facturée à l'image, sur ton compte OpenAI : quelques centimes par image en qualité de travail, quelques dizaines de centimes en haute qualité. Une double page aboutie demande de 6 à 20 générations ; un strip revient à quelques euros, un album de 24 pages à une vingtaine de dollars, un album de 48 à 64 pages à 40 à 80 euros. Le harnais annonce un devis avant toute dépense.
   - **Cloudflare R2** (indispensable pour ranger les images) : elle sert à stocker tes images dans ton espace à toi. Sans elle, rien ne peut être généré non plus. C'est gratuit jusqu'à 10 Go stockés ; au-delà, environ 0,015 $ par Go et par mois, sans frais de téléchargement. Une carte bancaire est demandée même pour l'offre gratuite. Cloudflare affiche trois lignes, qui se collent toutes les trois dans la carte Cloudflare R2 de « Mon compte » ; l'atelier crée lui-même l'espace de rangement, en Europe. Si tu préfères un accès limité à un seul espace de rangement, tu le crées d'abord toi-même (emplacement « European Union ») et tu donnes aussi son nom dans « Mon compte » ; l'atelier te dit alors s'il faut y ajouter un réglage, et te le donne à coller dans Cloudflare.
   - **Topaz Labs** (facultative, pour l'impression) : elle sert à agrandir une planche validée en haute définition. Tout le reste fonctionne sans. Elle se paie à l'usage, sans abonnement, environ un crédit par image agrandie, et ne fonctionne pas à zéro crédit.
   - **Bria** (facultative, pour le fond perdu de l'impression) : elle sert à prolonger chaque planche au-delà de son bord, pour le fond perdu du master d'impression. Sans elle, le fond perdu se fait en miroir, gratuitement. Elle se paie à l'usage, environ 0,04 $ par page prolongée, une seule fois par page. L'atelier chiffre toujours avant de lancer.

   Claude te dit clairement ce qui bloque (OpenAI et Cloudflare R2 : sans elles, rien ne se dessine) et ce qui peut attendre le jour où l'on imprime (Topaz et Bria). Il revérifie jusqu'à ce qu'OpenAI et Cloudflare R2 soient en place, ou jusqu'à ce que tu préfères continuer sans : tu pourras alors écrire le scénario, mais rien produire, et il te le dit.

4. **Le tour du propriétaire** : Claude te présente tes projets en une courte liste (titre, nombre de planches), ou te dit qu'il n'y en a pas encore. Puis il t'annonce que tout est prêt.

5. **L'accompagnement** : si tu n'as encore aucun projet, Claude te pose une question : veux-tu qu'il t'accompagne jusqu'à ton premier projet ? Il reste alors deux étapes, ton premier univers (le tien, ou un univers ouvert partagé par d'autres auteurs), puis ton premier album, et le Guide de l'atelier suit les mêmes étapes. Si tu dis oui, le mode tuto s'active et Claude te dit de taper `/new-bd`. Si tu dis non, il te rappelle que `/new-bd` commence une bande dessinée, et que `/tuto-hyperbd` reste là si tu changes d'avis.

## Ce que ça crée pour vous

- Node.js sur ton ordinateur, s'il manquait et que tu as dit oui (avec, au besoin et sur un accord à part, l'installateur de ton système)
- Le jeton d'accès à l'atelier, enregistré dans ton dossier personnel et nulle part ailleurs : ni dans un fichier du projet, ni dans un récapitulatif
- Un point clair sur les droits de ton jeton et sur tes clés : lesquelles sont en place, lesquelles manquent, lesquelles peuvent attendre
- Le mode tuto activé, si tu l'as demandé

Ce qui n'est pas fait :

- Aucune clé n'est saisie par Claude : c'est toi qui les colles dans « Mon compte »
- Aucun projet n'est créé : pour commencer une bande dessinée, c'est `/new-bd`

## Prérequis

- Le plugin HyperBD installé
- Un compte sur l'atelier : le jeton et les clés se règlent dans son « Mon compte »
- Pour la clé OpenAI : un compte OpenAI avec un moyen de paiement (sans crédit, elle est refusée)
- Pour la clé Cloudflare R2 : un compte Cloudflare, avec une carte bancaire même pour l'offre gratuite
- Pour Topaz et Bria, le jour de l'impression : un compte chez chacun, avec un premier lot de crédits pour Topaz et un moyen de paiement pour Bria

Node.js n'est pas à installer avant : la commande s'en charge s'il manque.

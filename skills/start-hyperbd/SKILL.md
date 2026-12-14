---
name: start-hyperbd
description: "Prépare tout, une seule fois, pour travailler avec HyperBD : installe Node.js s'il manque, d'office et en le disant, relie Claude à l'atelier par le connecteur studio-entremondes (connexion par le compte, rien à copier) ou, si la personne le préfère, par un jeton d'accès, puis fait le tour des clés d'API (OpenAI et Cloudflare R2, indispensables ; Topaz et Bria, pour l'impression) en expliquant pour chacune à quoi elle sert, ce qu'elle coûte et comment l'obtenir. Utiliser quand la personne dit « /start-hyperbd », « installe HyperBD », « prépare tout », « on commence », ou juste après avoir installé le plugin."
compatibility: "Agent Skills standard (Claude Code ou Codex). Installe Node.js d'office quand il manque, en le disant à la personne, et rien d'autre : ni winget, ni Homebrew."
---

# Démarrer : la machine, l'atelier, les clés

## Communication

- Détecte la langue de la personne et réponds TOUJOURS dans cette langue (par défaut : français). Cela vaut pour tout : questions, avancement, confirmations, résumés, erreurs.
- En français, tutoie la personne, comme le fait l'atelier (sauf si elle te demande le vouvoiement).
- Parle un langage simple et concret. N'expose jamais de nom de script (`*.mjs`), de chemin interne ni de jargon : décris ce que tu fais en clair.
- Montre l'avancement sous forme d'une courte liste à cocher : la machine, l'atelier, les clés, le tour du propriétaire.
- **Par le connecteur, aucun secret ne passe par la conversation.** Sans lui, un seul s'y colle : le jeton d'accès de l'étape 2. Les clés d'API (OpenAI, Cloudflare, Topaz, Bria) se collent dans **Mon compte**, sur l'atelier, et nulle part ailleurs. Ne demande jamais la valeur d'une clé, n'écris jamais « colle-la ici » à propos d'une clé, et n'essaie jamais d'en saisir une.

La personne vient d'installer le plugin. À la fin de cette skill, sa machine sait parler à l'atelier, son compte a ce qu'il faut pour dessiner, et elle sait quoi taper pour commencer un album.

## Étape 1 : Node.js

Les commandes du harnais parlent à l'atelier par des scripts Node, et son garde-fou aussi. Vérifie :

```bash
node --version 2>/dev/null
```

Une version 18 ou plus : c'est bon, passe à l'étape 2. Sinon, installe Node.js comme le dit `${CLAUDE_SKILL_DIR}/NODE.md`, **sans demander l'accord de la personne** : dis-lui en une phrase ce qui s'installe et pourquoi, puis lance l'installation. Ce texte dit aussi quoi faire quand l'ordinateur la refuse (un poste protégé par une entreprise : une seule tentative, aucun contournement, un message prêt pour le service informatique), et quand la conversation ne voit pas encore Node.js après l'installation (fermer et rouvrir Claude, puis relancer `/start-hyperbd`).

Rien d'autre ne s'installe : ni winget, ni Homebrew, ni aucune bibliothèque.

## Étape 2 : l'atelier

HyperBD déclare le connecteur **studio-entremondes** : la personne se connecte avec son compte de l'atelier et n'a rien à copier. Appelle l'outil `moi` de ce connecteur.

- **Il répond avec un compte** : l'accès existe. Dis à qui il appartient et passe à l'étape 3.
- **Le connecteur demande une connexion, ou ses outils ne sont pas là** : dis-le dans ces termes :

> Pour que je travaille dans ton atelier, connecte-le une fois avec ton compte : rien à copier.
>
> - **Dans Claude Code** : tape `/mcp`, choisis « studio-entremondes », puis « Authenticate ».
> - **Dans l'application Claude** : ouvre les connecteurs (Paramètres, Connecteurs), trouve « studio-entremondes » et clique sur « Connecter ».
>
> L'atelier s'ouvre : connecte-toi, laisse les trois droits cochés (Lire, Écrire, Générer), et clique sur « Autoriser ».

Attends qu'elle te dise que c'est fait, puis rappelle `moi`. Le script de l'atelier, que les autres skills appellent, travaille alors avec un jeton de session d'une heure : l'outil `jeton_session` en donne un, que tu passes en tête de chaque commande (`STUDIO_SESSION=<jeton> node …`) sans jamais l'écrire dans un fichier ni le montrer ; périmé, tu en redemandes un.

**Si la personne préfère une clé d'API**, ou si son assistant ne sait pas brancher un connecteur, suis l'étape 1 de la skill `bd-connect` : un jeton créé dans **Mon compte**, onglet **Connecter Claude** (https://app.studio-entremondes.fr/compte?onglet=claude), donné dans la conversation ou tapé dans un terminal.

Vérifie aussi **les droits de l'accès** (`token.scopes` dans la réponse de `moi`) : il en faut trois pour tout le métier, `read` (lire l'atelier), `write` (écrire les textes, le scénario, le lettrage, lancer les exports) et `generate` (dessiner, retoucher, agrandir une image). Un accès sans `generate` suffit pour écrire un scénario, pas pour produire : dis-le tout de suite, et propose de refaire la connexion avec les trois droits plutôt que de le découvrir au premier dessin.

## Étape 3 : les clés, une par une, dans Mon compte

La réponse de l'atelier dit quelles clés sont en place. L'atelier ne dépense jamais rien à la place de la personne : chaque clé est la sienne, sur son propre compte, et c'est elle qui paie ce qu'elle génère.

**Les clés ne passent jamais par la conversation.** Mon compte les vérifie auprès de leur service, les chiffre, et ne les réaffiche jamais ; ici, elles resteraient en clair dans l'historique. Pour **chaque clé absente**, explique en clair les trois choses ci-dessous, puis termine toujours par la même consigne :

> Colle-la dans **Mon compte**, onglet « Clés API »
> (https://app.studio-entremondes.fr/compte?onglet=cles) : clique sur la carte
> <nom du service> pour l'ouvrir, colle la clé, puis « Vérifier et
> enregistrer ». Pas ici : l'atelier la vérifie et la chiffre. Dis-moi quand
> c'est fait.

Le mode d'emploi détaillé est aussi écrit dans chaque carte, une fois ouverte
(« Comment obtenir la clé »).

**Si la personne colle quand même une clé dans la conversation** : ne la répète pas, ne l'utilise pas, ne l'écris nulle part. Dis-lui que sa place est Mon compte, et qu'elle peut la régénérer chez le fournisseur si elle préfère qu'elle ne reste pas dans l'historique de la conversation.

### OpenAI (indispensable pour dessiner)

- **À quoi ça sert** : générer les images des planches, des personnages, des décors (GPT Image).
- **Ce que ça coûte** : facturé à l'image, sur son compte OpenAI. Quelques centimes par image en qualité de travail, quelques dizaines de centimes en haute qualité. Une double page aboutie demande de 6 à 20 générations ; un strip revient à quelques euros, un album de 24 pages à une vingtaine de dollars, un album de 48 à 64 pages à 40 à 80 euros. Le harnais annonce un devis avant toute dépense.
- **Comment l'obtenir** : un compte sur platform.openai.com avec un moyen de paiement (sans crédit, l'API refuse) ; page **API keys**, « Create new secret key », un nom parlant ; copier la clé tout de suite (elle commence par `sk-` et ne sera plus affichée).

### Cloudflare R2 (indispensable pour ranger les images)

- **À quoi ça sert** : stocker ses images, dans SON espace, pas dans celui de quelqu'un d'autre. Sans lui, rien ne peut être généré non plus.
- **Ce que ça coûte** : gratuit jusqu'à 10 Go stockés ; au-delà, environ 0,015 $ par Go et par mois. Aucun frais de téléchargement. Une carte bancaire est demandée même pour l'offre gratuite.
- **Comment l'obtenir** : un compte Cloudflare, puis R2 dans le menu ; « Manage R2 API Tokens », « Create API token », avec la permission « Admin Read & Write ». Cloudflare affiche alors trois lignes : l'Access Key ID, la Secret Access Key (elle ne sera plus affichée) et l'adresse européenne du point d'accès (celle qui contient « .eu »). Les trois se collent dans Mon compte, carte Cloudflare R2 : l'atelier crée lui-même son bucket, en Europe, et le règle pour que les images partent du navigateur. Rien d'autre à chercher, ni identifiant de compte, ni nom de bucket.
- **Si la personne préfère un jeton limité à un seul bucket** (« Object Read & Write ») : elle crée d'abord le bucket (emplacement « European Union »), et donne aussi son nom dans Mon compte. L'atelier lui dira alors s'il faut ajouter une règle d'envoi au bucket, et la lui donnera à coller dans Cloudflare.

### Topaz Labs (facultatif : l'impression)

- **À quoi ça sert** : agrandir une planche validée en haute définition, pour l'impression. Tout le reste fonctionne sans.
- **Ce que ça coûte** : à l'usage, sans abonnement, environ un crédit par image agrandie. La clé ne fonctionne pas à zéro crédit.
- **Comment l'obtenir** : un compte sur topazlabs.com, l'espace développeur (Topaz Labs API), un premier lot de crédits, puis une clé dans « API Keys ».

### Bria (facultatif : le fond perdu de l'impression)

- **À quoi ça sert** : prolonger chaque planche au-delà de son bord, pour le fond perdu du master d'impression, en générant la matière qui manque. Sans elle, le fond perdu se fait en miroir, gratuitement.
- **Ce que ça coûte** : à l'usage, environ 0,04 $ par page prolongée, une seule fois par page (le résultat est gardé). L'atelier chiffre toujours avant de lancer.
- **Comment l'obtenir** : un compte sur platform.bria.ai, un moyen de paiement (offre à l'usage), puis une clé sur la page des clés d'API.

Dis clairement ce qui est bloquant (OpenAI et R2 : sans eux, rien ne se dessine) et ce qui peut attendre (Topaz et Bria : le jour où l'on imprime). Puis demande à la personne de te dire quand elle a renseigné ses clés, et revérifie :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" me
```

Répète jusqu'à ce qu'OpenAI et R2 soient en place, ou jusqu'à ce que la personne préfère continuer sans (elle pourra écrire le scénario, mais rien produire : dis-le).

## Étape 4 : le tour du propriétaire

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" projects
```

Présente les projets sous forme de courte liste (titre, nombre de planches), ou dis qu'il n'y en a pas encore.

Annonce `🎉 PRÊT`, puis passe à l'étape 5.

## Étape 5 : l'accompagnement

Si la personne n'a encore aucun projet, propose le mode tuto, en une question :

> Veux-tu que je t'accompagne jusqu'à ton premier projet ? Il reste deux
> étapes : ton premier univers (le tien, ou un univers ouvert partagé par
> d'autres auteurs), puis ton premier album. Le Guide de l'atelier suit les
> mêmes étapes.

Oui :

```bash
node "${CLAUDE_SKILL_DIR}/../../scripts/studio.mjs" parcours --activer
```

puis : « C'est parti. Tape `/new-bd`. » Non : « Pour commencer une bande
dessinée, tape `/new-bd` ; `/tuto-hyperbd` si tu changes d'avis. » Le
protocole du tuto est dans `${CLAUDE_SKILL_DIR}/../../templates/tuto.md`.

## Règles

- Le jeton de session du connecteur ne s'écrit jamais dans un fichier ni dans un message : il ne vit que dans la commande qui l'emploie.
- Un jeton d'accès (sans connecteur) ne s'écrit jamais dans un fichier du projet, ni dans un récapitulatif, ni dans un commit : il vit dans le dossier personnel de la personne, et lui seul.
- Jamais de mot de passe, jamais de valeur de clé dans la conversation : sans connecteur, le jeton d'accès est le seul secret qui s'y colle.
- Un accès se retire d'un clic dans Mon compte, onglet Connecter Claude ; un jeton perdu ne se retrouve pas : on en crée un nouveau et on révoque l'ancien.
- Cette skill n'a pas de mode `--auto` : elle est faite de gestes que seule la personne peut faire.

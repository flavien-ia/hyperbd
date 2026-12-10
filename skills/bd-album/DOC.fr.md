# /bd-album

Pilote la production de tout l'album, scène après scène et dans l'ordre du récit (dialogues, planches, lettrage), puis la relecture, la couverture et le point final, sous un budget global, avant de préparer sur ton accord ce qui part au lecteur et à l'imprimeur.

## Quand l'utiliser

Après la planche test, quand tu veux enchaîner tout l'album. Tu peux aussi le demander avec tes mots : « produis l'album », « enchaîne tout », « fais toute la BD ».

Les autres commandes du métier travaillent une scène à la fois ; celle-ci les enchaîne sur tout l'album. Elle n'invente rien : elle appelle, dans l'ordre du récit, ce que chacune sait faire, elle tient le budget, elle s'arrête aux endroits où tu dois signer, et elle sait reprendre.

Elle suppose acquis tout ce qui précède : le brief, l'univers, les personnages, le scénario, la direction artistique, les personnages et les décors dessinés, la planche test validée, et la bible de voix. Si l'un manque, elle te renvoie vers la commande concernée et s'arrête : produire un album sans planche test, c'est découvrir un défaut de fabrication soixante fois.

Trois façons de la mener :

- **Le mode guidé** (par défaut) : Claude s'arrête à chaque scène. Tu regardes dans l'atelier et tu dis « suite ».
- **Le mode automatique** (`--auto`) : Claude ne s'arrête qu'aux trois signatures (le plan de production, la première scène produite, l'album relu). Le budget est obligatoire.
- **Le mode tout automatique** (`--full-auto`) : Claude ne s'arrête jamais : tu donnes un scénario, tu reviens avec un album. Le budget est obligatoire. Le plan, la première scène et le rapport de relecture sont quand même écrits au journal, pour que tu puisses les contrôler après coup.

Ce que tu peux aussi préciser :

- **Le projet** : l'album concerné.
- **Le budget** (`--budget`) : en dollars, pour tout l'album. C'est un plafond. En mode automatique et en mode tout automatique, il vaut accord et plafond : Claude ne te pose pas de question à chaque image, et ne le dépasse jamais. En mode guidé, Claude te le demande s'il n'est pas donné, puis annonce l'estimation du plan et attend ton oui avant la première génération payante.
- **La scène de départ** (`--depuis`) : tu la désignes par son nom ou son identifiant. Le plan commence à cette scène, les précédentes sont considérées comme acquises, et Claude te le dit.
- **Sans la couverture** (`--sans-couverture`) : l'étape de la couverture et de la quatrième est sautée.

## Comment ça se passe

1. **Les vérifications avant de partir** : Claude lit l'état de l'album dans l'atelier (si aucun accès n'est enregistré, il t'envoie vers `/start-hyperbd` et s'arrête), puis vérifie qu'une planche test validée existe (image validée et lettrage validé ; sinon `/bd-planche-test`), que la bible de voix et la bible graphique existent (sinon `/bd-voix`, `/bd-da`), que le budget est donné, et que tes clés pour dessiner et pour ranger les images sont là (OpenAI et R2) : sans elles, rien ne se dessine. S'il manque quelque chose, il s'arrête net et te dit pourquoi.
2. **Le plan de production, première signature** : sans rien dépenser, Claude compose la liste des scènes validées dans l'ordre du récit, chacune avec son budget de planches et son état (découpée ou non, planches produites ou non, lettrage fait ou non) ; la qualité des images (celle que le journal a retenue, ou par défaut les cases en qualité moyenne et la planche entière en haute définition ; si elle n'a jamais été fixée, il te pose la question ici, car c'est elle qui fait le prix) ; le total de planches à produire et le coût estimé, avec une marge pour les reprises. Si l'estimation dépasse le budget, il te le dit tout de suite et te propose de réduire le nombre de scènes, de baisser la qualité ou de relever le budget : on ne commence pas un album dont on sait qu'il ne tiendra pas dans son budget. Le plan est écrit au journal. En mode guidé et en mode automatique, Claude te le montre et attend ta signature.
3. **Scène après scène** : pour chaque scène du plan, dans l'ordre, trois temps. Un temps déjà fait est sauté, un temps à moitié fait reprend là où il en était.
   - Les dialogues (gratuit) : si la scène n'a pas encore ses planches, elle est découpée en planches et en cases avec ses dialogues, comme le fait `/bd-dialogues`. C'est là que se choisit ce que l'image montrera et ce qu'elle laissera deviner.
   - Les planches (payant) : elles sont produites comme le fait `/bd-planches`, avec le budget restant de l'album comme plafond : dessinées, regardées par un juge, reprises, validées, et leur lettrage naît.
   - Le lettrage (gratuit) : les bulles sont placées, jugées et validées, comme le fait `/bd-lettrage`.
4. **La fin de chaque scène** : une ligne cochée, le coût de la scène et le cumul de l'album, une entrée de journal (ce que les juges ont fait bouger, ce qui reste fragile). Le budget s'affiche à chaque scène : dépensé, restant, estimé pour la suite.
5. **La première scène produite, deuxième signature** : en mode guidé et en mode automatique, Claude te montre la scène dans l'atelier, ses coûts réels et ce que ce premier passage a appris (le coût moyen par planche réajuste l'estimation), puis attend. C'est la validation de toute la chaîne avant de dérouler le reste. Pour les scènes suivantes, il attend ton « suite » en mode guidé, et continue seul en mode automatique.
6. **La relecture de l'album, troisième signature** : toutes les scènes faites, avant la couverture. D'abord un audit, comme le fait `/bd-audit` : l'album passé au crible par lots (dates, noms, mécaniques, arcs, rappels, sources). Ensuite une relecture d'ensemble : un juge regarde toutes les pages lettrées dans l'ordre et cherche une seule chose, la dérive. Un personnage a-t-il changé de visage entre le chapitre 1 et le chapitre 4 ? La palette a-t-elle glissé ? C'est le seul moment où quelqu'un voit l'album d'un bloc. Enfin le rapport : les corrections de l'audit (faites dans le lettrage, ou laissées en liste pour les pages verrouillées), les planches à reprendre, les planches restées sans image, le coût réel. En mode guidé et en mode automatique, Claude te montre le rapport et attend ta signature ; tu peux demander la reprise de telle planche avant d'aller plus loin. En mode tout automatique, il reprend les planches que la relecture juge dérivées, dans la limite du budget, et continue.
7. **La couverture et la quatrième** : sauf si tu as demandé de la sauter, elles sont faites comme le fait `/bd-couverture` : le concept, la page (ou la couverture à plat si l'album est cartonné), le titre, le dos et la quatrième. L'album a alors une première et une dernière page, que les exports prennent d'eux-mêmes.
8. **Le point final** : le bilan, sans arrondir : les planches produites, validées, lettrées ; celles restées sans image et pourquoi ; les scènes reprises et le nombre de tours qu'elles ont demandé ; le coût réel contre le budget ; ce que la relecture a fait bouger ; ce qui reste fragile pour l'impression (un visage, une palette). Une dernière entrée de journal.
9. **Vers le lecteur et l'imprimeur** : ce qui reste à faire entre un album produit et un album imprimé. En mode guidé et en mode automatique, Claude te propose chaque geste et le fait sur ton accord.
   - Les numéros de page : c'est un réglage d'album, que l'atelier calcule d'après la place de chaque planche. Beaucoup d'albums n'en impriment pas : c'est un choix d'édition, que la bible graphique ou toi tranchez. Si oui, ils sont activés, les pages qui n'en portent pas sont masquées (une pleine page, une ouverture de chapitre), et Claude te demande de regarder deux pages dans l'atelier.
   - Une version figée : la V1 ne bougera plus. C'est elle qu'on envoie en relecture, pendant que l'album continue à vivre. Si un lien de lecture existe, il vise désormais cette version.
   - Le contrôle avant tirage (gratuit) : ce que le master contiendra, page par page, ce qui manque (une image, des textes validés, la résolution au format), et le devis des deux étapes payantes.
   - La chromie (facultative) : les couleurs de l'album telles qu'elles partent à l'imprimeur, et le profil de couleurs de l'imprimeur. Elle se règle dans l'atelier, pas depuis Claude : si l'imprimeur t'a fourni un profil, c'est là que tu le déposes. Sans chromie, l'image sort telle quelle, convertie avec le profil de l'atelier.
   - L'assemblage : un PDF de contrôle, en couleurs d'écran (RGB), au format rogné, sans fond perdu. C'est lui qu'on relit avant de payer quoi que ce soit.
   - L'agrandissement (crédits Topaz, hors du budget d'images) : les pages qui n'atteignent pas 300 dpi à leur format y sont amenées. Claude chiffre d'abord, et ne lance que sur ton accord explicite.
   - Le fond perdu, puis le master : le fond perdu ajoute de la matière autour de chaque page, pour que rien ne parte à la coupe. Il se fait en miroir, gratuitement et par défaut ; ou il est généré par Bria, environ 0,04 $ la page, s'il y a une clé Bria dans Mon compte, et dans ce cas il se chiffre et se confirme comme l'agrandissement. Le master sort ensuite : A4 avec 3 mm de fond perdu, traits de coupe et couleurs d'impression (CMYK) par défaut. Une couverture à plat sort dans son propre fichier, avec un rembord de 15 mm (un autre à la demande de l'imprimeur). Claude te donne l'adresse du master et, à part, celle de la couverture : l'atelier efface ces fichiers quatorze jours après leur fabrication.

   En mode tout automatique, Claude fait les deux premiers gestes (les numéros de page seulement si la bible graphique le dit) et l'assemblage, et chiffre le reste : ni Topaz ni Bria ne se dépensent sans ton accord explicite.

Dans l'atelier, la fenêtre du master s'ouvre depuis la vue Aperçu (menu de téléchargement, « Le master d'impression ») et porte cinq onglets : Planches, Chromie, Agrandissement, Fond perdu, Master. Le PDF de contrôle se demande à Claude, ou par « Le tout en PDF » du même menu. Une partie seulement de l'album peut se tirer, par ses pages (par exemple la couverture et les pages 1 à 8).

**Quand une planche ne sort pas.**

- Un refus de sécurité du fournisseur d'images : après les reformulations prévues, si la planche est restée sans image, elle est notée « à faire autrement » et l'album continue. Une planche ne bloque pas l'album, mais elle bloque son export, et le bilan le dira.
- Un crédit épuisé, un plafond de facturation atteint ou une clé refusée : l'album s'arrête ici, proprement, avec le bilan, le journal et ce qu'il faut faire pour reprendre. Ce n'est pas un échec : `/bd-album` reprendra seul à la bonne scène quand la cause sera levée.
- Une limite de débit ou une autre erreur qui persiste : Claude passe à la scène suivante et le note.

**Le budget est un plafond.** L'atteindre arrête la production, au milieu d'une scène s'il le faut : bilan honnête, journal, et l'album reprendra là quand le budget sera rouvert. Si l'album n'est pas complet (budget atteint, arrêt pour crédit, planches à faire autrement), Claude te le dit comme tel : album interrompu à telle scène, avec ce qui bloque et la commande qui reprend.

**Reprendre.** Relancer `/bd-album` sur un projet en cours ne te redemande rien de ce qui peut se lire dans l'atelier : le plan se recompose depuis les scènes, les planches et le journal ; les scènes finies sont sautées ; la première scène incomplète reprend au temps qui lui manque. Tes signatures déjà données sont au journal et ne te sont pas redemandées, sauf si le plan a changé (une scène ajoutée, un budget rouvert) : alors Claude te le dit et tu signes le plan de nouveau.

## Ce que ça crée pour vous

- Le plan de production, écrit au journal
- Pour chaque scène validée du récit : son découpage en planches et en cases avec ses dialogues, ses planches dessinées et validées, son lettrage placé et validé
- Le rapport de relecture de l'album : l'audit et le regard d'ensemble
- La couverture et la quatrième, sauf si tu as demandé de les sauter
- Le bilan final : planches, reprises, coût réel contre le budget, ce qui reste fragile
- Au journal : le plan, chaque scène, chaque arrêt, chaque signature, le rapport de relecture
- Sur ton accord : les numéros de page, une version figée de l'album, le contrôle avant tirage, le PDF de contrôle, l'agrandissement, le fond perdu et le master d'impression (avec, pour une couverture à plat, son fichier à part)

Ce qui n'est pas fait :

- Une planche que le fournisseur d'images a refusée jusqu'au bout reste sans image, notée « à faire autrement » : elle est à faire d'une autre façon (une planche importée à la main, par exemple), et elle bloque l'export tant qu'elle manque.
- Les corrections qui touchent une page verrouillée restent en liste.
- La chromie se règle dans l'atelier, pas depuis Claude.
- L'agrandissement et le fond perdu génératif ne sont jamais lancés sans ton accord explicite.
- Les fichiers du master ne sont pas gardés : l'atelier les efface quatorze jours après leur fabrication.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur, et une clé d'images configurée dans l'atelier : les clés pour dessiner et pour ranger les images (OpenAI et R2)
- Tout ce qui précède la production : le brief, l'univers, les personnages, le scénario avec ses scènes validées, la direction artistique et sa bible graphique, les personnages et les décors dessinés
- Une planche test validée, image et lettrage (`/bd-planche-test`)
- La bible de voix (`/bd-voix`)
- Un budget en dollars pour tout l'album, obligatoire en mode automatique et en mode tout automatique
- Pour l'impression seulement : des crédits Topaz pour l'agrandissement, et une clé Bria dans Mon compte si tu veux un fond perdu généré plutôt qu'en miroir

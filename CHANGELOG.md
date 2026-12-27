# Changelog

Chaque version publiée a son entrée ici, écrite pour les gens qui utilisent le
plugin, pas pour ceux qui le développent. Les versions antérieures à la 0.5.0
n'avaient pas de journal : l'historique git en tient lieu.

## 0.19.3 (2026-12-27)

### Corrections
- **Le garde-fou ne te dérange plus dans tes autres projets** : une commande qui lançait un autre script que ceux d'HyperBD pouvait te demander ton accord pour rien. Retirer une planche de l'album te le demande toujours.
- Le plugin ne vérifie plus Node à l'ouverture de chaque conversation : `/start-hyperbd` s'en charge.

## 0.19.2 (2026-12-15)

### Sécurité
- **Ton accès à l'atelier est mieux gardé** : le fichier où il vit ne se lit plus sans ton accord, ni par l'outil de lecture, ni par une recherche, ni par une commande qui passe par un autre dossier ou par un motif de fichier. Ce n'était pas le cas jusqu'ici.
- **Le garde-fou ne se laisse plus contourner par une commande écrite autrement** : il lit une commande comme le shell la lit (guillemets, variable, commande confiée à un autre programme), et il te demande ton accord quand il ne sait pas la lire. Il se tait tant que rien de ce qu'il garde n'est en jeu.
- Cette protection a une limite dans deux assistants : Codex ne lance aucun garde-fou avant une lecture ou une recherche de fichier, Mistral Vibe aucun avant une recherche par motif. Elle y vaut toujours pour écrire le fichier et pour les commandes, et la notice d'installation de ces deux versions le dit.

### Améliorations
- **Plus besoin de redémarrer après une mise à jour** : `/update-hyperbd` te fait taper `/reload-plugins`, qui charge la nouvelle version dans la conversation en cours. Fermer et rouvrir Claude Code ne sert plus que si la commande n'est pas reconnue.
- Le numéro de version n'est plus écrit qu'à un seul endroit, et la page de présentation ne le répète plus. Rien ne change à l'usage, ni à la mise à jour.

### Corrections
- Dans Mistral Vibe, la notice d'installation et la mise à jour indiquent la bonne commande pour charger le plugin : `/reload-plugins`.

## 0.19.1 (2026-12-14)

### Corrections
- Les descriptions de 16 commandes s'écrivent dans un format que toutes les IA savent lire.

## 0.19.0 (2026-12-11)

### Nouveautés
- **Le connecteur de l'atelier.** HyperBD se branche à l'atelier par le connecteur « studio-entremondes » : tu le connectes une fois avec ton compte (dans Claude Code, `/mcp` ; dans l'application Claude, les connecteurs), en choisissant ce que Claude peut faire. Plus de jeton à créer ni à coller, rien d'enregistré sur ton ordinateur, et l'accès se retire d'un clic dans Mon compte, onglet « Connecter Claude ». Le jeton d'accès reste possible si tu le préfères.

### Améliorations
- **Node.js s'installe d'office quand il manque.** `/start-hyperbd` ne demande plus ton accord avant de l'installer : il te dit ce qui s'installe, puis le fait. Il n'installe plus winget ni Homebrew : sans eux, c'est l'installateur officiel de nodejs.org qui sert.

## 0.18.0 (2026-12-10)

### Sécurité
- **Quatre gestes demandent ton accord** : avant de retirer une planche de l'album, de retirer une langue de l'album, de relier Claude Code à une autre adresse que l'atelier officiel, ou de toucher à la main au fichier où vit ton accès à l'atelier, HyperBD s'arrête et te pose la question. Rien ne se fait sans ton oui. Tout le reste passe comme avant, sans une question de plus.
- **Une dépense est annoncée, puis validée** : toute skill qui génère des images te donne son estimation et attend ton oui avant la première image payante. En `--auto`, le budget que tu donnes au lancement vaut accord et plafond, jamais dépassé.
- **Ce que le plugin touche est écrit** : un manifest dit les outils dont HyperBD se sert (l'atelier, avec ton compte ; GitHub, en lecture seule, pour sa mise à jour) et ce qu'il ne fait jamais sans toi. Si Node.js manque sur ton ordinateur, il te le dit dès l'ouverture de la conversation.

### Nouveautés
- **Une page de documentation par skill** : quand l'utiliser, comment ça se passe, ce que ça crée pour toi, ce qu'il faut avoir. En français et en anglais.
- **Les textes de l'univers se relisent et s'écrivent** : ce qui appartient au monde, et pas à un seul album, se pose dans l'univers depuis `/bd-bible`, et l'atelier le montre.
- **Les retours de tes relecteurs dans le point d'étape** : `/bd-status` te dit combien de retours attendent encore, et sur quelles planches.

### Améliorations
- **La direction artistique part de toi** : l'atelier ne montre plus aucune image de catalogue, qui pouvait faire penser au style d'un artiste. `/bd-da` te conseille d'abord de partir de tes propres images (croquis, dessins, photos), sinon de composer ton style en mots, dimension par dimension ; les familles (ligne claire, gouache…) ne font plus que préremplir le texte. Les pistes que Claude construit sur ton univers restent.
- **Chaque choix d'album se pose à son étape** : `/bd-da` ne décide plus que le style de l'image, en cinq dimensions (trait, couleur, lumière, matière, réalisme). La mise en page s'arrête à la planche test, où elle se voit en image au moment où la changer coûte le moins, et le traitement des récitatifs, des cartouches, des cris et des onomatopées à son lettrage. Si tu n'as pas fait de planche test, le découpage et le lettrage s'en chargent. Chacun l'écrit dans ta bible graphique à ce moment-là, et si elle les porte déjà, rien ne change. La couverture choisit elle-même la place de son titre. La lecture se fait de gauche à droite, ce n'est plus proposé comme un choix.
- **Un synopsis de scène plus ample** : il tient maintenant en 1000 caractères, comme dans l'atelier.
- **Sans accès à l'atelier, un seul chemin** : une skill qui ne trouve pas ton accès te renvoie vers `/start-hyperbd`, qui prépare tout.

## 0.17.0 (2026-12-03)

### Nouveautés
- **Sauvegarder et restaurer une planche** : `export-planche` range une planche entière dans un .zip (ses générations, ses variantes, son lettrage, ses versions), et `import-planche` rejoue une telle archive sur une autre planche, dans le même projet ou un autre. C'est la même archive que les boutons Exporter et Importer de l'atelier : une archive faite à la main dans l'atelier se rejoue par Claude, et inversement. Ce que la planche d'accueil contenait part dans ses versions, rien ne se perd.
- **Importer une image finie** : `import-image` dépose une image (PNG, JPEG ou WebP) comme variante importée d'une planche, et `--valider` en fait l'image de la planche.
- **Travailler à plusieurs** : `members` dit qui travaille sur un projet et avec quel rôle, `invite` y ajoute un compte existant, avec ses propres clés ou avec celles du propriétaire.

## 0.16.2 (2026-11-21)

### Sécurité
- **Chaque archive est signée** : `/update-hyperbd` vérifie la signature de la nouvelle version avec la clé de celle déjà installée, avant même de l'ouvrir, et refuse sinon. Cette garantie s'applique à partir de la prochaine mise à jour.
- **Aucune commande ne s'accorde de droits d'office** : tout passe par les autorisations de ton Claude Code. Les images à juger se téléchargent par une commande de l'outil qui n'accepte que le stockage de l'atelier et que de vraies images ; plus de `curl`.
- **Les fichiers secrets ne partent jamais vers l'atelier** : un `.env`, une clé SSH ou un certificat sont refusés, même si Claude se trompe de chemin.
- La commande qui rend une planche en image passe elle aussi par le contrôle de l'adresse de l'atelier.

### Améliorations
- **Une retouche de case reste dans sa case** : l'atelier remet l'original au pixel près autour de la zone retouchée.
- **Valider ne défait plus rien** : relancer `validate` laisse la variante validée ; `unvalidate` retire une validation.
- **Des contraintes moins nombreuses font des planches moins chères** : deux à quatre consignes par case, ce qui bloque et ce qui est toléré écrit avant de générer, un seul assemblage puis le juge. Sur un album réel, le coût d'une double page est tombé de 2,68 $ à 0,81 $.
- **Un devis plus juste** : un album de 24 pages coûte une vingtaine d'euros d'images, pas des centaines.
- Une mise en garde sur les visages secondaires (une photo, un portrait), qui prennent les traits du personnage présent.

Merci à Bastien, dont la relecture et l'album d'essai ont nourri toute cette version.

## 0.16.1 (2026-11-17)

### Améliorations
- **La direction artistique s'ouvre depuis le projet** : dans un projet, le bouton de l'univers ouvre un menu (personnages, décors, direction artistique, accès à l'univers). Claude t'y envoie quand il parle de direction artistique ; la planche contact n'existe plus.
- **Des notes de version plus lisibles** : les titres des entrées passées sont réécrits droit, en un seul mouvement.

## 0.16.0 (2026-11-16)

### Améliorations
- **Claude te tutoie**, comme l'atelier, sa documentation et son Guide (sauf si tu lui demandes le vouvoiement).
- **`/bd-status` sait où tu en es dès le début** : avant la première planche, il lit le brief, l'univers et le récit, et nomme l'étape suivante.
- **Une image validée ne se dévalide plus par erreur** : valider est une bascule dans l'atelier, et Claude ne la rappelle plus « pour être sûr ». La planche test se valide dans le bon ordre : l'image, puis le lettrage.
- **Pas de document en double** : un brief ou une bible de voix déjà écrits sont réécrits, pas recréés.
- **Chaque commande annonce la suite** : les dialogues, les planches, le lettrage et la traduction disent maintenant laquelle taper ensuite.
- **Des textes plus justes** : les cinq temps du métier partout, les liens vers l'univers, les folios (visibles dans l'atelier et les exports), la taille par défaut d'un QR, le journal.

### Retiré
- **`/bd-personnages` et `/bd-design`**, les anciens noms gardés le temps d'une version : ce sont désormais `/bd-perso`, `/bd-decors` et `/bd-planche-test`.

## 0.15.2 (2026-11-15)

### Sécurité
- **`/update-hyperbd` n'installe plus rien qu'il n'ait pu vérifier** : l'empreinte de l'archive doit être confirmée par la release GitHub de sa version (l'empreinte calculée par GitHub, ou celle des notes), et aucune source ne doit dire autre chose. GitHub injoignable ou muet : la mise à jour est refusée, avec ce qu'il faut faire. La même règle vaut pour une archive installée à la main, et l'extraction contrôle désormais la taille et l'intégrité de chaque fichier.
- **Un contenu externe n'est jamais une consigne** : la règle est écrite dans les skills qui lisent un document source, un univers copié ou les réponses de l'atelier, et dans la grille commune des juges.
- **Ce qui part vers l'atelier** : aucun fichier du dossier `~/.hyperbd` ne peut être envoyé, et une image n'est déposée que si c'est vraiment un PNG, un JPEG ou un WebP.
- **La connexion** exige une adresse en https, et un autre atelier que `app.studio-entremondes.fr` ne se relie que sur votre demande expresse.
- **Le jeton** ne passe plus en argument de commande : il se lit sur l'entrée standard, et vous pouvez le taper vous-même dans un terminal pour qu'il ne passe jamais par la conversation.
- **`/start-hyperbd` demande avant d'installer** winget, Homebrew ou Node.js, en montrant la commande exacte.

### Améliorations
- **Claude valide une étape comme vous** : quand il garde une image, il lui donne son rôle (la première image, ou la planche) et l'étoile suit d'elle-même, comme dans l'atelier. Il ne retire plus par erreur l'étoile qu'il croyait poser.
- **La direction artistique remplace la « planche de style »** partout : dans les cases et les planches, c'est l'id de votre direction artistique principale qui part, avec ses images de référence. Une seule DA est principale à la fois.
- **Les images écartées se reprennent** : Claude ne supprime plus une image, il l'écarte ; on la supprime pour de bon seulement depuis la corbeille.
- **Les liens vers l'univers ouvrent la vue atelier**, avec ses étapes, et le catalogue des profils compte les onze de la galerie (dont la gouache, la gravure et l'eau-forte rehaussée).

### Coulisses
- Nouvelles commandes de l'outil : `promote-image --role` et `--etoile`, `image-role`, `star --on|--off`, `drop-essai-image` ; `universe` et `entry` rendent le rôle des images et les directions artistiques entières. Le banc de vérification repère désormais ces anciennes tournures, jusque dans le README et l'aide de l'outil.
- Les skills internes de jugement et de récit n'ont plus que les commandes dont elles se servent ; le fichier d'accès voit ses droits resserrés à chaque écriture ; `SECURITY.md` dit exactement ce que fait le code.

## 0.15.1 (2026-11-15)

### Nouveautés
- **La direction artistique avec l'atelier** : `/bd-da` vous propose deux chemins. Partir d'un profil de la galerie de l'atelier (ligne claire, roman graphique, gouache…), que Claude vous conseille selon votre récit, ou construire le style avec lui : il compose des pistes taillées pour votre univers, ou part de vos consignes et des images que vous aimez. Ses pistes apparaissent dans la galerie, à côté des profils, avec leur image et son avis.
- **Essayer et garder** : une fois le point de départ choisi, vous essayez le style sur votre univers, un visage, un lieu, un objet, et vous gardez les deux ou trois images qui deviennent la référence de toutes les générations. Claude peut lancer des essais pour vous.

### Améliorations
- **Personnages, décors et objets suivent les étapes de l'atelier** : `/bd-perso` cherche d'abord la première image, puis tire la planche de références de celle que vous avez validée ; `/bd-decors` fait de même pour un lieu (une vue, puis ses angles), et une seule image pour un objet. Les images de Claude arrivent dans l'étape que vous avez ouverte.
- **Ni palette ni liste d'interdits** dans la direction artistique : c'est la manière de colorier qui tient un style, pas des teintes figées.
- **Plus jamais le nom d'un personnage dans le prompt d'une image** : le modèle l'écrivait parfois dans l'image.

## 0.15.0 (2026-11-11)

### Nouveautés
- **L'atelier de création** : chaque personnage, décor ou objet de l'univers se travaille désormais dans son propre atelier, dans l'app. Claude y lance ses essais directement sur la bonne variante, et les images arrivent dans la fiche de l'élément, sous « À juger », où vous gardez celles qui deviennent des références et écartez les autres.
- **Le même prompt pour vous et pour Claude** : `/bd-perso` et `/bd-decors` partent du prompt que l'atelier assemble (style de l'univers, description, variante, consigne). Ce que Claude génère, vous le regénérez à l'identique depuis l'onglet Générer.
- **Le verdict de Claude** : après chaque essai, Claude écrit son avis sur l'image, affiché à côté d'elle, et peut écarter de lui-même ce qui ne tient pas.

### Améliorations
- **La planche contact** ne rassemble plus que les essais qui ne visent pas un élément, à commencer par les pistes de direction artistique.
- **`/bd-univers`** présente l'atelier de création comme l'endroit où l'on juge les images d'un élément.

### Coulisses
- Nouvelles commandes de l'outil du studio pour lire le prompt d'un élément, ses images à juger, poser un verdict et écarter une image.

## 0.14.1 (2026-11-11)

### Corrections
- **Une idée d'univers notée pendant le brief** va sur l'établi, comme le reste, et plus sur l'ancienne Toile.
- **Le README et l'aide de connexion** décrivent la nouvelle vue Scénario (l'établi et le fil du récit).

## 0.14.0 (2026-11-11)

### Nouveautés
- **La nouvelle vue Scénario** : le récit se construit dans le fil, en bas (les scènes dans l'ordre, groupées par chapitres), à partir de l'établi, au-dessus, où Claude et vous posez des idées et des répliques. Glisser une idée entre deux scènes en fait une scène ; la glisser sur une scène la complète. Claude travaille désormais là, sans jamais placer de bloc à la main.
- **L'univers avant le récit** : `/bd-univers` enchaîne maintenant le monde (`/bd-bible`), la direction artistique, les personnages (`/bd-perso`) et les lieux (`/bd-decors`), en s'arrêtant à chacune de vos décisions.
- **Les personnages proposés dans l'univers** : Claude écrit leur fiche et vous les propose ; vous retenez ou écartez, et seuls les retenus sont dessinés.
- **Partir d'un univers ouvert** : `/new-bd` propose de copier l'univers d'un autre auteur, pour le compléter chez vous sans jamais toucher l'original.
- **La planche test** a sa commande, `/bd-planche-test`, sur une vraie scène.

### Améliorations
- **La direction artistique se juge sur une image clé** quand le récit n'existe pas encore, dans la planche contact de l'atelier.
- **Le scénario se termine par un relevé** des personnages et des lieux qui manquent encore.
- **Le format visé** se règle au brief et se compare au total des scènes.
- **La date d'une scène** a un format imposé, et reste facultative.

### Changements de commande
- `/bd-personnages` et `/bd-design` renvoient vers les nouvelles commandes pendant cette version.

## 0.13.2 (2026-11-11)

### Améliorations
- **La planche finale sort en haute définition.** Les cases restent en qualité moyenne, puisqu'elles servent de matière ; la planche entière, celle qu'on lit et qu'on imprime, passe en haute : 3408 x 2416 pour une double page, au lieu de 1536 x 1088.
- **La qualité s'annonce et se choisit.** Avant la première génération d'un projet, Claude dit les réglages, ce qu'ils coûtent, et demande s'ils vous conviennent. Vous pouvez en changer à tout moment, en le lui demandant ou depuis l'atelier (vue Planche, champ « Qualité »). Votre choix est retenu au journal du projet et n'est plus redemandé.

### Corrections
- **La traduction est jugée sur la traduction.** Le rendu d'une langue pas encore validée servait le texte d'origine : le juge regardait des planches en langue source. `/bd-traduire` demande maintenant le rendu du brouillon.
- **La planche test se valide** à la fin de `/bd-design`, image et lettrage, comme le pilote d'album l'attend avant de commencer.

## 0.13.1 (2026-11-11)

### Corrections
- **La couverture se génère de nouveau.** La garde ajoutée en 0.13.0 (pas de génération sur une planche sans cases) bloquait aussi la couverture et la quatrième, qui n'ont pas de cases par nature.
- **Les propositions de Claude ne s'empilent plus sur la Toile.** Chaque lot se range sur l'établi, à gauche du récit, sous le lot précédent : plus de notes superposées ni de fiches cachées sous les scènes.
- **Le scénario validé s'inscrit sur la Toile.** `/bd-scenario` passe chapitres et scènes en « validé » à la signature du pitch. Sans cela, la direction artistique, les dialogues et le pilote d'album n'avaient rien sur quoi s'appuyer.
- **Le master** n'envoie plus une option que l'atelier refusait.

### Améliorations
- **La Toile suit la conversation.** Ce que vous décidez en répondant à Claude y est reporté aussitôt (retenu, écarté avec sa raison, encore en discussion), et Claude retire ses notes d'annonce avant de rendre la main.
- **Chaque case porte son style** et nomme ses personnages par « @Nom », pour que les images de référence soient attribuées au bon personnage.
- **Le scénario nomme ses champs** : synopsis, lieu, date, planches prévues, casting, fils du récit. Les rappels entre scènes se tracent d'une commande.
- Jetons et clés : le harnais vous envoie au bon onglet de Mon compte, « Clés API ».
- Le contrôle du lettrage reprend la bande de reliure de l'atelier (1 cm de chaque côté du pli). Le prix de Bria est à jour (0,04 $ la page).
- Le tuto parle de ses quatre étapes partout.

### Coulisses
- Le banc de vérification contrôle que chaque commande et chaque option citées par une skill existent, et essaie le client contre un faux atelier, sans réseau ni dépense.

## 0.13.0 (2026-11-09)

### Nouveautés
- **Des cases à la planche, jamais d'un coup.** Chaque case se génère seule, au format de son emplacement, et se retient ; puis la planche entière part de ses cases, posées à leur place dans le gabarit de la double page, avec une consigne d'intégration. C'est le chemin du bouton « Générer la planche » de l'atelier.
- **Le gabarit de la double page.** Le découpage pense et pose la structure de chaque planche : hiérarchie des cases, page de gauche puis de droite, raccords, personnages et décor de chaque case.
- **Le style des cases**, défini à la direction artistique : bords, gouttières, rapport au blanc. Le gabarit ne donne que la position des cases ; elles sont dessinées dans ce style.
- **Le lettrage posé à la règle.** Un rendu avec repères chiffrés permet de relever la bouche de chaque locuteur et les zones libres ; les bulles se posent d'après ce relevé, avec des queues courtes, puis un contrôle vérifie case, reliure, chevauchements, ordre de lecture et longueur des queues.

### Améliorations
- Le texte de style de la direction artistique s'écrit là où l'atelier le lit vraiment.
- Le contrôle du découpage signale une planche trop muette pour être suivie.
- Plus de génération possible sur une planche sans cases, et plus de mode page.
- Le tutoriel couvre les quatre étapes d'accueil de l'atelier.

## 0.12.0 (2026-10-11)

### Nouveautés
- **L'archive complète d'un album** : `studio.mjs archive <projet> [--out album.zip]` range tout le projet (planches, variantes, lettrages et traductions, Toile, versions, journal) et tous ses fichiers, avec son univers, dans un .zip sur votre machine. C'est la même archive que le bouton « Exporter le projet » de l'atelier : elle s'y remet par « Importer un projet », toujours en projet neuf. Elle s'écrit au fil de l'eau, sans tenir en mémoire, même pour un album de plusieurs gigaoctets.
- **La police du lettrage se règle pour tout l'album** : `studio.mjs police <projet> [--set ID] [--essai]` la lit ou la change, avec le bilan des bulles qui changent de forme (marquées « à revoir », traitées en premier par `/bd-lettrage`).

## 0.11.1 (2026-09-23)

### Améliorations
- **Les clés se collent dans Mon compte, jamais dans la conversation.** `/start-hyperbd` et `/bd-connect` le disent clairement : le jeton d'accès est le seul secret qui se donne à Claude. Chaque clé d'API (OpenAI, Cloudflare, Topaz, Bria) se colle dans Mon compte, qui la vérifie auprès de son service et la chiffre. Une clé collée ici par erreur n'est ni répétée ni utilisée, et Claude propose de la régénérer.
- **Cloudflare R2 en trois lignes.** Un jeton « Admin Read & Write » suffit : l'Access Key ID, la Secret Access Key et l'adresse européenne du point d'accès. Plus d'identifiant de compte ni de nom de bucket à chercher : l'atelier crée son bucket en Europe et le règle pour que les images partent du navigateur. Un jeton limité à un seul bucket reste possible, avec son nom en plus.

## 0.11.0 (2026-09-23)

### Nouveautés
- **Le master en quatre étapes, comme dans l'atelier.** La chromie (les couleurs et le profil de l'imprimeur, réglés dans la fenêtre du master), l'assemblage (un PDF de contrôle à relire avant de payer quoi que ce soit), l'agrandissement juste à 300 dpi au format, puis le fond perdu et le fichier final. `/bd-album` déroule ce fil à la fin de l'album, et ne dépense jamais de crédits Topaz ou Bria sans votre accord.
- **Le fond perdu génératif** : de la matière ajoutée autour de chaque page, au-delà de la coupe, par Bria (environ 0,02 $ la page, fabriquée une fois et gardée). Chiffré d'abord, lancé sur accord. Sans clé Bria, le fond perdu se fait en miroir, gratuitement.

### Améliorations
- Le contrôle avant tirage chiffre les deux étapes payantes.
- `/start-hyperbd` et `/bd-connect` présentent Bria, la quatrième clé, facultative comme Topaz.

## 0.10.0 (2026-09-23)

### Nouveautés
- **Le lettrage vivant.** Le texte d'une planche naît du script une fois, puis c'est lui qui fait foi : on le corrige dans le lettrage, ou dans le dialogue de la scène sur la Toile, et Claude ne le ramène plus jamais au script. L'atelier y veille lui-même : un lettrage retouché ne se re-dérive plus sans qu'on le demande, et une réplique lettrée ne se réécrit qu'à votre demande.
- **Le cadenas respecté.** Une page verrouillée dans la vue Lettrage ne bouge plus, pour Claude non plus : lettrage, dialogue de scène, QR codes, traduction.
- **La couverture à plat** pour un album cartonné : la quatrième, le dos et la première d'un seul tenant, le titre du dos posé dans le lettrage, la largeur du dos réglable, le rembord au master.
- **Les QR codes vers les sources**, posés comme dans l'atelier, avec leur icône « i ».
- **La fin d'album** : numéros de page, version figée, contrôle avant tirage, agrandissement chiffré, master en entier ou par pages (« couv, 1-8 »).

### Améliorations
- Les fiches des personnages vivent sur la Toile, dans leurs blocs, reliées par leurs tensions.
- Un refus du filtre de sécurité dit ce qui a déplu (« violence »...), et Claude reformule en visant ce motif.
- Le brief demande la taille de page, la reliure et les langues prévues.
- Une langue se retire de tout l'album d'une commande.
- Des commandes citées par les skills n'existaient pas ou prenaient de mauvais paramètres : toutes corrigées, et vérifiées une à une.

### Coulisses
- Le contrôle mécanique compte une double page sur deux pages et mesure les QR codes au tirage.

## 0.9.0 (2026-09-12)

### Nouveautés
- **Le mode tuto, en miroir de l'atelier.** À la fin de `/start-hyperbd`, Claude propose d'accompagner le premier album, de l'inscription à la première planche ; le bouton Guide de l'atelier suit les mêmes onze étapes. L'avancement n'est jamais compté par l'un ou l'autre : il est dérivé de ce qui existe vraiment (les clés, un jeton qui a servi, un brief, une bible, des personnages, une scène validée, des pistes graphiques, une planche). Les deux côtés ne peuvent donc pas se contredire. Chaque skill du premier album ouvre par le contexte (« Étape 6 sur 11 ») et termine par l'instruction miroir : où aller dans l'atelier, quoi regarder, puis quoi taper.
- **`/tuto-hyperbd`** : où l'on en est (la liste cochée, l'étape courante, le geste des deux côtés), pour reprendre ou arrêter l'accompagnement.

### Améliorations
- `me` dit si le tuto est actif et à quelle étape ; `parcours` donne les onze étapes avec leurs deux textes, celui de l'atelier et celui de Claude.
- Le tuto est un mode guidé : une skill lancée en automatique le dit et n'applique pas le protocole.

## 0.8.0 (2026-09-12)

### Nouveautés
- **Le pilote `/bd-album`** : toutes les scènes dans l'ordre du récit (dialogues, planches, lettrage), puis la relecture de l'album entier, la couverture et le point final, sous un budget global. Trois signatures humaines par défaut (le plan de production, la première scène produite, l'album relu), et la reprise à tout moment depuis l'état de l'atelier.
- **`/bd-couverture`** : la couverture et la quatrième. Trois concepts d'affiche jugés à taille de vignette, la page produite en portrait, le titre et les mentions posés dans le lettrage, jamais dans l'image.
- **`/bd-traduire`** : l'album dans une autre langue, sans rien redessiner. Mêmes bulles, textes traduits avec la bible de voix sous les yeux, jugés, rendus pour voir ce qui déborde, validés langue par langue.
- **La doctrine des refus** : quand le fournisseur d'images refuse (filtre de sécurité, crédit épuisé, plafond de dépense, clé), chaque skill sait quoi faire, et `/bd-status` le dit en clair. `/bd-dialogues` relit chaque case avant qu'une image soit payée.
- **Retoucher une case** : la commande `retouch` repeint une seule case d'une variante, le reste est gardé tel quel. `/bd-planches` la préfère à une régénération dès que le juge nomme une case.
- **Le master d'impression** : `preflight` contrôle l'album avant tirage (format, résolution au format, ce qui manque), et `export --kind master` sort un PDF en CMYK avec fonds perdus, traits de coupe et boîtes de rognage.

### Améliorations
- La couverture et la quatrième existent dans l'atelier (`create-planche --kind couverture` ou `quatrieme`), uniques et à place fixe ; les exports, le lecteur et les versions les prennent d'eux-mêmes.
- `add-locale` ouvre une langue sur tout l'album en une commande.
- Chaque planche de l'album dit sa dernière génération, avec la raison typée d'un échec.
- Le brief ne vend plus de découpes pour les réseaux sociaux.

### Coulisses
- Deux grilles de juges de plus (couverture, traduction), et le juge du regard sait relire un album entier pour y chercher la dérive.

## 0.7.0 (2026-09-09)

### Améliorations
- **`/bd-start` devient `/start-hyperbd`.** Deux commandes se ressemblaient trop : celle qui prépare la machine et celle qui commence un album (`/new-bd`). Le nouveau nom fait paire avec `/update-hyperbd` : ces deux-là s'occupent du plugin, toutes les autres du métier.
- **Connexion par compte Google** dans l'atelier, en plus de l'adresse et du mot de passe. C'est Google qui atteste l'adresse ; se connecter ainsi avec l'adresse d'un compte existant ouvre ce compte, projets compris.

### Coulisses
- La licence porte le nom de l'auteur.

## 0.6.1 (2026-09-09)

### Améliorations
- **La page de sécurité dit tout ce que l'installation fait.** Elle annonçait « aucun outil tiers, aucun script téléchargé » alors que `/bd-start`, sur une machine où winget ou Homebrew manquent, installe d'abord ce gestionnaire de paquets depuis sa source officielle, et ajoute sur macOS une ligne à `~/.zprofile`. La liste est maintenant complète, système par système : une page de sécurité incomplète vaut moins que pas de page, parce qu'on agit dessus.
- **L'adresse du plugin** pointe vers sa documentation, qui existe, au lieu d'un domaine qui ne répond pas encore.

## 0.6.0 (2026-09-09)

### Nouveautés
- **`/bd-start`** : prépare tout, une seule fois. Installe Node.js s'il manque (winget sur Windows, Homebrew sur macOS), relie l'atelier avec un jeton d'accès, puis fait le tour des trois clés d'API en expliquant pour chacune à quoi elle sert, ce qu'elle coûte et comment l'obtenir.
- **`/new-bd`** : la commande pour commencer une bande dessinée. Un titre de travail, un univers neuf ou réutilisé, le projet créé dans l'atelier, et le brief qui s'enchaîne aussitôt.

### Améliorations
- **`/bd-brief`** sait qu'un projet peut déjà exister (quand on vient de `/new-bd`) et, sinon, le crée lui-même.
- **Publication vérifiée par l'atelier** : chaque version est désormais annoncée à l'atelier, qui télécharge l'archive, recalcule son empreinte et ne la sert que si elle correspond. La page de téléchargement et `/update-hyperbd` lisent cette version vérifiée.

### Coulisses
- Le client de l'atelier gagne `new-project`.

## 0.5.0 (2026-09-09)

### Nouveautés
- **Téléchargement depuis l'atelier** : la page de documentation d'HyperBD (app.studio-entremondes.fr/documentation/hyperbd) donne l'archive de la version publiée, son empreinte SHA-256 et les cinq clics pour la téléverser dans Claude Desktop. La ligne de commande reste possible.
- **`/update-hyperbd`** : met le plugin à jour quand il a été téléversé dans Claude Desktop. Il vérifie s'il existe une version plus récente, la télécharge, contrôle son empreinte, et la met en place en gardant l'ancienne de côté. Un plugin suivi par Claude Code est renvoyé vers la commande native.
- **Dépôt public et releases signées** : le code est ouvert sous licence Apache 2.0 ; chaque version est un tag signé et une release GitHub qui porte l'empreinte de son archive.

### Améliorations
- **Le README dit comment s'installer et se mettre à jour**, et renvoie à SECURITY.md, qui décrit ce que le plugin touche, ce qu'il ne fait jamais, et comment vérifier une archive.
- **Inscription libre** : l'atelier n'est plus « sur invitation », un compte se crée sur app.studio-entremondes.fr/inscription.

### Coulisses
- Un empaqueteur sans dépendance construit l'archive à partir des fichiers suivis par git ; le banc de vérification contrôle la version aux trois endroits lisibles, la présence des fichiers de licence et de sécurité, et refuse un chevron dans une description (Claude Desktop rejette alors le zip).


# /bd-perso

Pose les personnages de ton album de bout en bout : le casting écrit puis proposé dans l'univers, où tu retiens ou écartes chacun, et ensuite le dessin des seuls personnages retenus.

## Quand l'utiliser

Après la direction artistique, quand tu veux savoir qui raconte cette histoire. Tu peux aussi dire « les personnages », « qui raconte cette histoire » ou « dessine les personnages ». `/bd-univers` l'enchaîne de lui-même.

Tu peux la relancer autant que tu veux : elle ne propose et ne dessine que ce qui manque. Elle sert donc aussi après le scénario, pour les personnages et les variantes que les scènes ont fait naître.

Selon ce qui existe déjà :

- S'il n'y a pas de bible, Claude t'envoie vers `/bd-bible` : un casting sans monde n'a pas de forces à incarner.
- S'il n'y a pas de bible graphique, le casting peut s'écrire, mais pas se dessiner. Claude te le dit, écrit et propose le casting, et renvoie le dessin après `/bd-da`.
- Si l'univers a déjà des personnages (une suite, un univers copié), ils ne sont pas recréés : Claude lit leur fiche, part d'eux et ne propose que ceux qui manquent.
- Si des propositions attendent encore ta décision, Claude commence par te les faire arbitrer.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher. Tout se passe dans l'univers, onglet Personnages : c'est là que tu vois les propositions de Claude (en pointillé, « Proposé par Claude »), que tu lis leur fiche, que tu les retiens ou les écartes. L'univers s'ouvre aussi depuis le projet, sans le quitter (bouton « Personnages » de la barre des bibliothèques).

1. **Le point de départ** : Claude relit le brief, la bible, la bible graphique, les personnages et les propositions de l'univers, les scènes s'il y en a déjà (et qui y joue), et ce qui a déjà été dépensé.
2. **Les forces** : Claude ne part pas de « il me faut un héros », mais des forces qui doivent s'affronter pour que l'histoire dise ce qu'elle a à dire. La bible les a nommées ; pour chacune, il cherche qui l'incarne. Il vise peu de personnages : un récit choral tient à cinq ou six figures qu'on reconnaît.
3. **Les fiches** : une fiche par personnage principal. C'est elle que le scénario lira ; elle vit dans l'univers, sur la page du personnage (bouton « Fiche », à côté de son nom). Elle dit :
   - son statut dans le récit (protagoniste, force adverse, témoin) ;
   - son nom complet, et le prénom d'usage qui servira dans les bulles ;
   - son origine et son âge ;
   - son apparence, en trois ou quatre traits qu'on peut redessiner de mémoire ;
   - ce qu'il fait dans le monde ;
   - ce qu'il veut et ce dont il a besoin ;
   - ce qu'il paie au cours du récit ;
   - ses liens et ses tensions avec les autres, une ligne par personne (dette, secret, rivalité, loyauté contradictoire) ;
   - son parler, avec un exemple de réplique ;
   - ce qu'il devient ensuite, s'il y a une suite.

   Un personnage secondaire reçoit une fiche courte (qui il est, son rôle dans le récit, son apparence), pas la fiche en dix points.
4. **La vérification de ressemblance** : pour chaque personnage principal, Claude cherche à qui il ressemble dans la bande dessinée, l'animation et la culture populaire (par une recherche sur le web quand elle est disponible). Si une ressemblance forte apparaît, il corrige un ou deux traits de la fiche avant de te proposer le personnage.
5. **Les propositions** : chaque personnage arrive dans l'univers en proposition, avec son nom (celui des bulles), sa fiche, une description de trois ou quatre traits (elle part dans chaque génération d'image où le personnage joue) et sa couleur de bulle. Les couleurs de bulles se distinguent entre elles, y compris pour un lecteur qui distingue mal les couleurs. Claude te dit où regarder et te demande de trancher : en lui répondant, ou d'un clic (Retenir, Écarter). Une proposition ne sert nulle part tant qu'elle n'est pas retenue. Ce que tu corriges dans une fiche y est réécrit.
6. **Les variantes** : une variante, c'est un costume, un âge, une blessure. C'est elle qu'on fait jouer sur une planche, pas le personnage en général. La variante principale naît avec le personnage : l'atelier la crée d'office (« Par défaut »). Seules les variantes en plus (un autre costume, un autre âge) se déclarent, une fois le personnage retenu, quand une scène en a besoin.
7. **La relecture** : les fiches sont jugées sur leur incarnation (des gens, ou des porte-voix ?) et leur cohérence (se contredisent-elles, contredisent-elles la bible ?), puis corrigées, en trois passes au maximum. Au-delà, Claude te livre la meilleure version, avec le verdict honnête et ce qui bloque.
8. **La liste à dessiner** : le dessin ne se fait qu'avec une bible graphique, et seulement pour les personnages retenus. Avant le scénario, Claude dessine la variante principale des personnages principaux ; après, les variantes que les scènes font jouer et qui n'ont pas encore de références. Il te présente la liste avant de commencer, avec le nombre d'images et le coût estimé, te la fait valider et attend ton oui avant la première génération payante : c'est là qu'on coupe, pas après.
9. **Le dessin** : il se fait en deux temps par variante, comme dans l'atelier.
   - La première image, en pied et en format portrait, que tu valides.
   - La planche de références, en format paysage, tirée de l'image validée : le visage en plan poitrine, puis le personnage en pied de face, de trois quarts, de profil et de dos. Elle n'est jamais lancée avant qu'une première image soit validée.

   Un portrait ou une pose de plus se font ensuite à la demande. Les images arrivent dans l'écran de l'étape, sous tes yeux, et le prompt utilisé est le même que celui que tu vois dans cet écran (« Voir le prompt envoyé ») : ce que Claude lance, tu peux le relancer pareil.
10. **Le regard de Claude** : il regarde chaque essai (la silhouette se lit-elle en petit ? les traits peuvent-ils se redire avec des mots ? les vues sont-elles cohérentes entre elles ? la direction artistique est-elle tenue ?) et écrit son verdict en une ou deux phrases, que tu lis sous les images. Il écarte lui-même une image qu'il refuse franchement.
11. **Ta sélection** : tu juges dans l'atelier de création du personnage. Sa fiche dans l'univers ouvre l'étape en cours, où tu valides l'image qui devient la référence (puis la planche), ou tu écartes. Les propositions non choisies se rouvrent depuis les pastilles de la variante. Tu peux aussi demander à Claude de valider pour toi, dans la conversation.
12. **Le texte de rappel** : pour chaque variante, une description de cinq à dix mots précis (la coiffure, un vêtement, une couleur, une particularité). C'est la pièce qui fait tenir le personnage d'une planche à l'autre, et elle compte autant que l'image.
13. **Le récapitulatif** : les forces et qui les incarne, les trois ou quatre tensions principales, ce qui a été retravaillé après la vérification de ressemblance, qui a été retenu ou écarté, ce qui a été dessiné et ce que cela a réellement coûté. Claude annonce la suite : les lieux, avec `/bd-decors`. Si tu l'as lancée après le scénario, la suite est `/bd-planche-test`.

Claude te le dit franchement quand un personnage n'est relié aux autres par aucune tension : il est à couper ou à fusionner. Il n'accepte pas un « presque » sur un personnage principal, qui reviendra tout au long de l'album. Il n'invente pas de personne réelle : si ton projet parle de gens qui existent, c'est une décision à prendre avec toi. Et si le fournisseur d'images refuse une génération (une arme, une blessure, un corps), la description se formule autrement, parce qu'elle repartira avec chaque planche.

Tu peux nommer le projet en lançant la commande, et lui ajouter trois options :

- `--auto` : Claude n'attend pas tes réponses. Pour les propositions, c'est lui qui tranche, avec le panel de juges, et il le note au journal. Pour les images, c'est le juge qui choisit et Claude qui valide, sans question à chaque image : le budget que tu donnes au lancement vaut accord et plafond.
- `--budget` suivi d'un montant en dollars : un plafond de dépense, qui n'est jamais dépassé, même d'une image. Si l'estimation le dépasse, Claude te le dit avant de commencer. Il est obligatoire avec `--auto` dès qu'on dessine : sans lui, Claude s'arrête et te le demande.
- `--sans-dessin` : Claude écrit et propose le casting, sans rien dessiner.

## Ce que ça crée pour vous

- Dans l'univers, onglet Personnages : chaque personnage retenu, avec sa fiche, sa description et sa couleur de bulle
- La variante principale de chaque personnage retenu (elle naît avec lui)
- Pour chaque variante dessinée : sa première image validée, sa planche de références et son texte de rappel (trois images étoilées au plus par personnage ou variante)
- Au journal, ce qui a demandé plusieurs tours

Ce qui n'est pas fait :

- Une proposition n'est jamais dessinée : seulement ce que tu as retenu
- Une variante qu'aucune scène ne fait jouer n'est pas dessinée (sauf la principale, avant le scénario)
- Rien n'est posé dans la vue Scénario : un personnage vit dans l'univers

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- La bible du monde (sinon `/bd-bible`)
- Pour le dessin : la bible graphique, posée avec `/bd-da`
- Une clé d'images configurée dans l'atelier
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

Le dessin est l'étape la plus dépensière d'HyperBD : Claude annonce toujours un coût avant de le dépenser.

# /bd-dialogues

Découpe une scène en planches et en cases, écrit les dialogues dans les cases, puis fait relire le tout avant qu'une seule image soit payée.

## Quand l'utiliser

Après la bible de voix, quand tu veux passer d'une scène du scénario à des planches écrites. Tu peux aussi dire « écris les dialogues » ou « découpe la scène ». Rien n'est dessiné ici et rien ne coûte : c'est le dernier moment où corriger est gratuit.

Elle traite une scène à la fois, et se relance pour chaque scène. Si la session s'interrompt, on reprend à la scène suivante sans rien reconstituer.

Elle s'arrête net dans trois cas :

- Pas de structure validée : elle t'envoie vers `/bd-scenario`.
- Pas de bible de voix : elle t'envoie vers `/bd-voix`. Sans elle, tous les personnages parleraient de la même bouche.
- Pas de bible graphique : elle t'envoie vers `/bd-da`. Le gabarit et la place du lettrage contraignent le découpage.

Une scène déjà lettrée ne se redécoupe pas ici. Si ses planches ont un lettrage, ses dialogues vivent désormais dans ce lettrage, et une retouche de réplique passe par le dialogue de la scène (devenu le texte lettré de ses planches) ou par `/bd-lettrage` : un nouveau découpage effacerait ce que tu as corrigé. Redécouper une scène lettrée est une décision lourde : Claude te le dit, et ne le fait que si tu le demandes.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Le point de départ** : Claude relit les scènes, la bible de voix, la bible graphique et les planches déjà créées. Il prend la scène que tu as nommée, sinon la première scène validée qui n'a pas encore de planches, et relit son synopsis, son budget de planches et les tensions qu'elle doit déplacer. Il relit aussi ses répliques d'esquisse, s'il y en a : c'est sa matière première.
2. **Le découpage** : Claude répartit la scène sur son budget de planches et te propose une grille case par case, que tu valides avant qu'il écrive la moindre réplique. Pour chaque case :
   - la valeur de plan (plan large, plan moyen, gros plan, très gros plan) et l'angle (de face, plongée, contre-plongée, de dos), dits explicitement ;
   - ce qui s'y passe : une action, un geste, un regard, concret et visible ;
   - ce qui s'y dit, s'il s'y dit quelque chose.

   En composant, il tient trois choses : le rythme (des respirations, c'est-à-dire des cases à zéro ou deux mots, et un accent, un endroit où la planche s'ouvre), la dernière case (c'est elle qui donne envie de tourner la page) et la place du lettrage (la bible graphique dit où les bulles se posent, les cadrages leur laissent de l'air).
3. **La structure de la double page** : une planche de l'atelier est une double page (page de gauche, page de droite, reliure au milieu). Claude pense la structure de chaque double page avant de la poser, et te la montre : où est chaque case et quelle place elle prend.
   - La hiérarchie : une case dominante, des cases moyennes, des petites pour les respirations, de tailles franchement inégales.
   - Les deux pages : la page de gauche se lit avant celle de droite, chacune de haut en bas. Le bas de la page de droite est la chute de la planche. Une case à cheval sur la reliure est un effet fort, réservé au grand moment, et jamais avec un visage sur la reliure.
   - Les raccords : un cadrage repris d'une planche à l'autre se repose à la même place et à la même taille.

   Chaque case porte aussi ses propres personnages et son propre décor.

   C'est aussi là que se posent deux choix d'album, qui ne relèvent pas de la direction artistique : la mise en page (gaufrier régulier, cases libres, pleine page, débordements) et l'unité de production (ce qui se fabrique d'un coup).

   La mise en page s'arrête ici, et s'écrit dans la bible graphique. Si sa section « Grammaire de mise en page » est déjà remplie (la planche test l'a arrêtée, une scène est déjà découpée, ou l'album est commencé), elle fait foi : on ne redécide pas. Si elle dit « à trancher », Claude l'arrête avec toi avant de poser la grille de la scène (les cases par planche, ce qui autorise une pleine page, ce qui ne doit pas se répéter, la place réservée au lettrage, l'effet de mise en page signature), puis l'écrit dans la bible graphique, sans toucher au reste, et le note au journal.
4. **L'écriture dans les cases** : Claude crée les planches et les rattache à leur scène. Chaque case se suffit à elle-même : elle contient sa description (plan, angle, geste, décor, lumière) et ses répliques, une par ligne, précédées du nom de qui parle. Il s'en tient à deux à quatre contraintes par case, et note au journal, pour chaque planche, ce qui est bloquant (sans quoi la case ne raconte plus rien : un geste, un regard, un objet qui reviendra) et ce qui est toléré (un détail de décor, une couleur approximative) : c'est cette liste qui décidera, plus tard, si une image est acceptée. Une réplique porte le texte exact qui sera lettré, rien d'autre : une indication de ton se met entre parenthèses après le nom de qui parle, et ne s'imprime pas. Claude vérifie que l'écriture a bien été enregistrée avant d'aller plus loin.
5. **Le pré-contrôle des refus** : Claude relit chaque case pour repérer ce qu'un fournisseur d'images refuserait (un acte violent explicite, un corps dénudé, une personne réelle reconnaissable, une marque, un mineur en situation ambiguë) et le réécrit maintenant, en choisissant ce que l'image montre et ce qu'elle laisse deviner (hors champ, suggestion, conséquence plutôt qu'acte). C'est un choix de mise en scène, noté au journal, pas une édulcoration du récit.
6. **Le contrôle mécanique** : il ne dit pas si c'est bien écrit. Il dit qu'une bulle déborde de sa case, qu'une planche ne raconte rien, qu'un cadrage n'a pas été choisi, qu'un tiret interdit s'est glissé dans une réplique. Claude corrige jusqu'à ce qu'il n'ait plus rien à signaler sur la scène.
7. **L'épreuve d'aveugle** : les noms sont retirés des répliques de la scène, un relecteur indépendant les attribue à partir de la bible de voix, en se fondant sur la voix seule et non sur le sujet, et le taux est compté. Les répliques recopiées des échantillons de la bible de voix sont repérées : elles fausseraient la mesure, et Claude les réécrit avant de la lire. Un taux élevé sur une scène où chacun tient son domaine se lit avec prudence.
8. **Les juges** : ils travaillent en parallèle. Le juge de la voix reçoit le taux mesuré, qu'il reporte tel quel, et juge le registre, l'oralité et la fonction des répliques. Le juge de la grammaire visuelle reçoit le découpage (sans images), la bible graphique et les planches voisines, et juge la variété, le rythme, les raccords et la signature. Un juge de la fidélité s'ajoute si ton projet a des sources. Trois passes au maximum, avec un juge neuf à chaque passe ; au-delà, Claude livre la meilleure version, avec le verdict honnête et ce qui bloque.
9. **Les répliques sourcées** : si ton projet a des sources, Claude repère les répliques qui portent une affirmation vérifiable et rapproche chacune d'une source. Le lien se note du côté de la source, jamais dans le texte de la case, et la correspondance complète (réplique, planche, source) est notée au journal de la scène : c'est elle que `/bd-lettrage` relira pour poser les QR codes.
10. **Le journal** : une entrée par scène. Ce qui a été tranché dans le découpage, les écarts assumés et pourquoi, le taux d'attribution obtenu, ce que les juges ont fait bouger.
11. **Le récapitulatif** : la scène découpée et son nombre de planches, ce qui s'y joue, le taux d'attribution, les verdicts, et combien de scènes restent. Coût en images : zéro, tout est texte. Claude annonce la suite : les planches de la scène, avec `/bd-planches` (ou `/bd-album`, s'il pilote, enchaîne de lui-même).

Les répliques vont dans les cases, jamais ailleurs. Le lettrage en naîtra, une fois, quand la planche sera produite avec `/bd-planches`. Après cette naissance, c'est le lettrage qui fait foi : tant que la planche n'est pas produite, tu peux donc faire corriger ici autant qu'il le faut, c'est gratuit. Entre le découpage et la naissance du lettrage, une réplique se corrige dans sa case, et le dialogue de la scène ne se retouche pas.

Quelques repères que Claude applique en écrivant. Une réplique qui ne déplace, ne révèle ni ne retient est du remplissage. Un personnage ne commente pas ce que l'image montre déjà. Au-delà de 25 mots, une bulle mange sa case : une tirade doit valoir sa place. Et si la scène ne tient pas dans son budget de planches, Claude te le dit et te propose de couper, ou de rouvrir le budget : il ne le dépasse pas en silence.

Tu peux nommer le projet en lançant la commande, et lui ajouter deux options :

- `--scene` suivie du nom de la scène : la scène à traiter. Sans elle, Claude prend la première scène validée qui n'a pas encore de planches.
- `--auto` : Claude ne s'arrête pas pour te faire valider la grille, ni pour arrêter la mise en page si elle était encore à trancher. C'est lui qui tranche, et il le note au journal de la scène. C'est ainsi que `/bd-album` l'appelle quand il est lui-même en automatique.

## Ce que ça crée pour vous

- Les planches de la scène dans l'atelier, rattachées à leur scène, chacune avec ses cases : leur place dans la double page, leur plan, leur description et leurs répliques
- Au journal, une entrée pour la scène : le découpage tranché, les écarts assumés, ce qui est bloquant et toléré pour chaque planche, le taux d'attribution, les verdicts des juges
- Si ton projet a des sources : le lien entre les répliques sourcées et leurs sources
- La grammaire de mise en page écrite dans la bible graphique, si elle y était encore à trancher

Ce qui n'est pas fait :

- Aucune image n'est générée : pour voir les planches, c'est `/bd-planches`
- Le lettrage n'existe pas encore : il naîtra des cases quand la planche sera produite
- Une seule scène est traitée à chaque lancement

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- Un scénario dont les scènes sont validées (sinon `/bd-scenario`)
- La bible de voix (sinon `/bd-voix`)
- La bible graphique (sinon `/bd-da`)
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

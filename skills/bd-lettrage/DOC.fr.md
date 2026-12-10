# /bd-lettrage

Pose le texte sur tes planches dessinées : les bulles naissent du script une seule fois, sont placées, contrôlées, jugées sur ce qui se voit, puis validées, avec les QR codes vers les sources quand l'album en a.

## Quand l'utiliser

Après la production des images, quand des planches sont dessinées et attendent leur texte. Tu peux aussi le demander avec tes mots : « lettre les planches », « pose les bulles ».

C'est la dernière étape avant l'impression, et la seule où une erreur se voit par tout le monde : un lecteur ne remarque pas un cadrage discutable, il remarque toujours une bulle sur un visage.

La couverture et la quatrième ne se lettrent pas ici : leur titre, leurs mentions et leur dos se posent avec `/bd-couverture`.

Ce que tu peux préciser en la lançant :

- **Le projet** : l'album concerné.
- **Certaines planches seulement** (`--planches`) : celles que tu désignes.
- **Une scène** (`--scene`) : les planches de cette scène.
- **Le mode automatique** (`--auto`) : même dans ce mode, aucune réplique déjà lettrée n'est réécrite sans ton accord. Les corrections proposées t'attendent dans la liste de fin.

## Comment ça se passe

1. **L'état de chaque planche** : Claude le lit dans l'atelier. Si aucun accès à l'atelier n'est enregistré, il t'envoie vers `/start-hyperbd` et s'arrête. Une planche sans image n'est pas traitée ici (c'est `/bd-planches` qui la produit). Une planche verrouillée n'est pas touchée. Une planche sans lettrage voit le sien naître. Une planche dont les bulles ne sont pas validées passe au placement et au jugement. Une planche déjà validée n'est pas touchée.
2. **Les bulles « à revoir » d'abord** : quand la police de l'album a changé, l'atelier signale les bulles dont la forme a bougé (le nombre de lignes, la hauteur, la marge de la page, le contact avec une autre bulle). Claude les reprend en premier, page par page : il regarde la page et corrige la place ou la largeur de la bulle, ou retire simplement le signalement quand la bulle va bien telle quelle. Si l'une d'elles est sur une page verrouillée, il te la signale sans y toucher.
3. **La naissance du lettrage** : les répliques viennent du script de la planche, une seule fois. Ensuite, c'est le lettrage qui fait foi : c'est lui qu'on imprime, lui que la vue Scénario montre dans la fiche de la scène, lui qu'on traduit. Le script des cases n'est plus qu'un brouillon, qui n'est pas tenu à jour.
4. **Corriger une réplique, s'il le faut** : une réplique lettrée ne se réécrit qu'avec ton accord. Une fois acceptée, la correction (une coquille, un mot, une ligne de trop) se fait dans le lettrage lui-même, pour une planche ou pour une scène entière. Les bulles suivent le texte : une réplique corrigée garde sa bulle et sa place, une réplique retirée emporte la sienne, une réplique ajoutée fait naître une bulle au bord droit de la planche, et la page repasse alors à valider. Si l'album est traduit, la correction met ses traductions en retard : Claude te le dit, et `/bd-traduire` les rattrape.
5. **Le relevé** : les bulles qui viennent de naître sont dans la bonne case, pas encore à la bonne place. Claude lit la planche avec une grille graduée et relève, pour chaque réplique, sa case, la bouche de celui qui parle (ou le bord de la case d'où vient la voix s'il est hors champ) et les zones libres de la case : un décor calme, de préférence en haut et du côté de celui qui parle. Un visage, des mains qui agissent, l'objet que la case montre et la reliure ne sont jamais des zones libres.
6. **Le placement** : chaque bulle est posée d'après ce relevé, dans une zone libre de sa case, plutôt vers le haut et près de la tête de celui qui parle. Sa largeur est réglée pour deux à quatre lignes, sans dépasser 45 % de la largeur de la case, et la taille du texte reste celle de l'album. La queue est courte et pointe vers la bouche : si la bouche est loin, c'est la bulle qu'on rapproche, pas la queue qu'on allonge. Elle ne traverse jamais un visage, un autre personnage ni une autre bulle. Dans une case, la première réplique est la plus haute, ou la plus à gauche à hauteur égale. Claude respecte la place que la bible graphique réserve au lettrage. Le traitement des récitatifs et des cartouches (boîtes franches, intégrés au décor, absents ; leur couleur, leur position) s'arrête ici, et non à la direction artistique. Celui des cris et des onomatopées aussi, au même moment : le texte ne se dessine jamais dans l'image, c'est le lettrage qui le pose. Si la bible graphique les a déjà arrêtés (la planche test l'a fait, ou l'album est commencé), elle fait foi : on ne redécide pas. Si elle les dit « à trancher », Claude les arrête ensemble avec toi avant de poser le premier, puis les écrit dans la bible graphique, sans toucher au reste, et le note au journal.
7. **Le contrôle par le calcul** : un contrôle dit, bulle par bulle, ce qui est mécaniquement faux : une bulle qui déborde de sa case ou mord sur la reliure, deux bulles qui se chevauchent, un ordre de lecture inversé, une queue qui sort de la case ou pointe dans sa propre bulle, un texte trop petit pour l'impression. Claude corrige jusqu'à ce que tout soit bon.
8. **La vérification de l'œil** : Claude regarde la planche lettrée avec des repères (chaque queue devant la bonne bouche, aucune bulle sur un visage), puis sans repères, comme un lecteur.
9. **Les QR codes vers les sources** : dans un album documentaire, une réplique qui cite un chiffre, une étude ou un fait porte un QR code qui mène à la fiche de sa source, sur la page publique du projet. Quelle réplique porte quelle source a été noté au journal de la scène par `/bd-dialogues` : Claude le relit avant de poser un QR code. Il le pose dans une zone calme (un mur, un ciel, une marge de case), jamais sur un visage, sur un bord de case, sur la reliure ou tout près du bord de la page. Une icône « i » dit à quelle réplique le code se rapporte, et Claude l'approche de la bulle concernée. Tous les QR codes d'un album ont la même taille (environ 3,2 cm sur une page A4 par défaut) : elle ne change que si tu le demandes, et jamais sous 2,5 cm environ, parce qu'en dessous un téléphone accroche mal.
10. **Le juge du placement** : un juge regarde la planche lettrée : la lisibilité à l'impression, l'ordre de lecture, rien sur les visages, les queues, les marges de rognage. Trois verdicts possibles.
    - Valider : la planche passe à la validation.
    - Ajuster : le juge rend des corrections bulle par bulle. Claude les applique, refait le rendu et le soumet à un juge neuf.
    - Refaire : le problème n'est pas le placement mais le texte. Une réplique trop longue se raccourcit dans le lettrage, avec ton accord. Un personnage qui parle sans être dans sa case renvoie à l'image ou au découpage (`/bd-planches`, `/bd-dialogues`).

    Trois tours au maximum. Au-delà, Claude livre la meilleure version, avec le verdict honnête et ce qui bloque.
11. **La validation** : en mode guidé, Claude s'arrête à chaque planche avant de valider son lettrage : il te montre la planche lettrée, tu regardes et tu dis oui. En mode automatique, le verdict du juge suffit. Les textes de la planche sont alors marqués « Textes validés ». C'est ce qui fait apparaître la planche dans l'aperçu, dans la lecture et dans les liens partagés. Claude écrit une entrée de journal par planche : ce que le juge a fait bouger, et ce qui reste discutable.
12. **Le récapitulatif** : les planches lettrées et validées, celles qui restent, les pages verrouillées laissées telles quelles, les QR codes posés (et si la page des sources est ouverte), ce que les juges ont fait bouger, ce qui reste fragile. Puis l'annonce de la suite : la scène suivante (`/bd-dialogues`), ou, toutes les scènes faites, la couverture (`/bd-couverture`).

**Les moments où c'est toi qui décides.**

- Valider le lettrage d'une planche, en mode guidé : Claude s'arrête à chaque planche et attend ton oui.
- Réécrire une réplique déjà lettrée : toujours avec ton accord.
- Ouvrir le cadenas d'une page : une page verrouillée refuse toute écriture, celle de Claude comprise. Il ne cherche pas de détour, et ne te demande pas de la déverrouiller pour un simple ajustement. Si une correction s'y impose vraiment, il te dit laquelle et c'est toi qui ouvres le cadenas.
- Ouvrir la page publique des sources : elle doit être ouverte avant le tirage, car un QR code imprimé qui mène à une page fermée ne se rattrape pas. C'est une décision d'édition : Claude te la demande.
- Tout réaligner sur le script : si le lettrage a été retouché depuis sa naissance (par toi dans l'atelier, ou par Claude), il n'est pas refait depuis le script, ce qui effacerait ces corrections. Cela ne se fait que si tu le demandes expressément, en sachant que tu perds tes corrections.
- Vider un lettrage : si le script ne porte plus aucune réplique alors que le lettrage en a, l'atelier protège le lettrage. Le vider est un geste délibéré, que Claude explique dans la conversation et au journal.

**Ce que Claude ne touche pas ici.** Les couleurs des bulles viennent des personnages et valent pour tout l'album : si deux couleurs se confondent, il te le dit et te renvoie vers `/bd-perso`. La police est arrêtée par la bible graphique et se règle dans l'album (`/bd-da`, ou les Réglages de l'album). Les numéros de page ne se posent pas dans le lettrage : c'est un réglage d'album que `/bd-album` fait à la fin ; Claude laisse seulement leur coin libre (en bas, côté extérieur, par défaut). Un QR code posé ne se déplace pas comme une bulle : s'il gêne, c'est la composition de la case qu'il faut revoir.

**Reprendre.** Relancer `/bd-lettrage` relit l'état de l'album dans l'atelier : c'est ce qui permet de reprendre après n'importe quelle interruption.

## Ce que ça crée pour vous

- Le lettrage de chaque planche traitée : ses bulles, placées dans leurs cases
- Les QR codes vers les sources et leur icône « i », quand l'album a des sources
- Les planches marquées « Textes validés », qui apparaissent alors dans l'aperçu, la lecture et les liens partagés
- Une entrée de journal par planche : ce que le juge a fait bouger, ce qui reste discutable
- Un récapitulatif de fin, avec les corrections de répliques qui attendent ton accord

Rien n'est généré ici : le coût est de zéro.

Ce qui n'est pas fait : les pages verrouillées et les planches déjà validées ne bougent pas, les planches sans image attendent `/bd-planches`, la couverture et la quatrième se lettrent avec `/bd-couverture`, les numéros de page se règlent avec `/bd-album`. Ni les couleurs des bulles ni la police ne sont changées.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur
- Des planches qui ont leur image, produites par `/bd-planches`
- Pour les QR codes : des sources enregistrées dans l'atelier pour le projet

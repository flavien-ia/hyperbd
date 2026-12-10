# /bd-voix

Pose la bible de voix de ton album, personnage par personnage, et prouve par une épreuve d'aveugle mesurée que les voix se distinguent vraiment.

## Quand l'utiliser

Après le casting et la direction artistique, avant d'écrire le moindre dialogue. Tu peux aussi dire « la bible de voix » ou « comment ils parlent ». C'est un travail qu'on croit pouvoir sauter (on écrit les scènes, on ajustera) : en pratique on n'ajuste jamais, et tout l'album se retrouve écrit d'une seule voix, distribuée entre plusieurs noms.

Sans casting, la skill s'arrête et t'envoie vers `/bd-perso` : une voix se pose sur quelqu'un, pas sur un rôle.

Si une bible de voix existe déjà, Claude te dit ce qu'elle couvre et te propose de la compléter plutôt que de la refaire.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Le point de départ** : Claude relit la bible, la bible graphique, les personnages de l'univers et les scènes.
2. **Les registres** : un registre par personnage qui joue dans plus de deux scènes. Les figurants n'en ont pas : ils ont seulement besoin de ne pas parler comme les protagonistes. Pour chacun, Claude te propose, et tu valides :
   - le niveau de langue, et d'où il vient (« il parle comme le manuel qu'il a appris par cœur à quinze ans » plutôt que « soutenu ») ;
   - le rythme : la longueur des phrases, s'il coupe, s'il laisse traîner ;
   - deux ou trois tics, pas dix ;
   - ce qu'il ne dirait jamais ;
   - dans quel sens sa voix se déforme sous pression.

   Claude les tire de la fiche du personnage et des tensions entre les personnages. Il fait diverger les voix volontairement : pour deux personnages proches d'origine et de milieu, il choisit sur quoi ils diffèrent (le débit, le rapport à la question, le degré de politesse, ce qu'ils font des silences).
3. **Les échantillons** : Claude écrit 3 à 5 répliques canoniques par personnage principal. Pas des maximes : des phrases qu'il dit dans une situation ordinaire.
4. **L'épreuve d'aveugle** : c'est le cœur de cette skill.
   - Les noms sont retirés des répliques.
   - Un relecteur indépendant attribue chaque réplique à un personnage. Il ne reçoit que les registres, jamais les échantillons avec leur nom, et il doit se fonder sur la voix seule (longueur de phrase, niveau de langue, tournures, tics), pas sur le sujet abordé.
   - Le résultat est compté, pas estimé : le taux de bonnes attributions, le taux qu'on obtiendrait en répondant toujours le personnage qui parle le plus, l'écart entre les deux, une note sur 10 et les confusions, nommées.
   - Si le verdict dit que les voix sont différenciées, on continue. S'il dit que deux voix sont interchangeables, Claude ne réécrit pas tout : il relit les répliques confondues, trouve ce qu'elles ont en commun, fait diverger un seul axe, puis refait l'épreuve avec un relecteur neuf.
   - Trois passes au maximum. Au-delà, Claude garde la meilleure version, te dit franchement le taux obtenu et signale quelles voix restent proches.

   Un bon taux peut être trompeur : si chaque personnage a ses propres sujets, on le reconnaît au thème et non à la voix. Avant de se fier à un bon score, Claude vérifie donc que chacun parle de choses que l'autre pourrait aborder ; sinon, il réécrit les échantillons sur des situations communes et refait l'épreuve. En dessous de 12 répliques, le taux est peu fiable : il se lit comme une indication, pas comme un verdict.
5. **Les conventions d'écriture** : Claude propose des valeurs par défaut, les ajuste à ton projet, et tu valides.
   - L'oralité et les contractions : « je ne sais pas » ou « j'sais pas », et dans quelles bouches.
   - Les silences : le silence d'un personnage occupe une case et vaut un temps. Rare, sinon le temps ne vaut plus rien.
   - Les cris : ce qui se fait, et à partir de quelle intensité.
   - Le récitatif : le projet se l'autorise, ou pas.
   - Les documents lus à l'image : leur langue est écrite, pas parlée.
   - La typographie : apostrophes typographiques, guillemets français, et jamais de tiret cadratin ni demi-cadratin, nulle part.
   - Les noms en apostrophe : par défaut, on ne s'appelle pas par son prénom en conversation, le lettrage dit déjà qui parle.

   S'y ajoutent ce que le découpage hérite de la bible graphique (le gabarit, la place du lettrage, l'effet de mise en page signature : on le rappelle, on ne le redécide pas ; si la mise en page y est encore « à trancher », c'est écrit tel quel, et la planche test ou le découpage l'arrêtera) et quatre réflexes de découpage à surveiller : la scène qui finit sur une case muette, l'émotion en gros plan de visage, la double page coupée en deux moitiés symétriques, la silhouette de dos en clôture. Chacun est bon une fois et devient un tic à la troisième : chaque emploi devra être un choix.
6. **L'écriture de la bible de voix** : Claude compose le document et l'écrit dans le projet. S'il en existait déjà un, il le réécrit plutôt que d'en créer un second. Il note au journal ce qui a été tranché : les axes de divergence retenus, le taux d'attribution obtenu (c'est la preuve que la bible a été vérifiée), les voix restées proches.
7. **Le récapitulatif** : les voix posées et ce qui les sépare, le taux d'attribution obtenu, les conventions arrêtées, ce qui reste fragile. Claude annonce la suite : `/bd-dialogues`.

Tu peux nommer le projet en lançant la commande.

## Ce que ça crée pour vous

- La bible de voix, dans le projet : les registres, les répliques canoniques et les conventions d'écriture
- Au journal : les axes de divergence retenus, le taux d'attribution mesuré, les voix restées proches

Ce qui n'est pas fait :

- Aucun dialogue de scène n'est écrit : c'est `/bd-dialogues`
- Les figurants n'ont pas de voix posée

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- Un casting dans l'univers (sinon `/bd-perso`)
- La direction artistique posée
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

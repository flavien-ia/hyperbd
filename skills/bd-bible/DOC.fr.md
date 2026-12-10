# /bd-bible

Écrit la bible du monde de ta bande dessinée, par écrit et sans aucune image : la prémisse, choisie parmi plusieurs pistes contrastées, puis la bible elle-même et le prompt d'univers.

## Quand l'utiliser

Après le brief, quand tu veux inventer le monde où l'histoire aura lieu. Tu peux aussi dire « la bible », « on invente le monde » ou « la prémisse ». C'est la première étape de la phase univers : `/bd-univers` l'enchaîne de lui-même.

S'il n'y a pas encore de brief, la skill passe d'abord par `/bd-brief` : on ne construit pas un monde sans savoir à qui l'on parle.

Si ton projet s'appuie sur un univers déjà fourni (HELO, ou la copie d'un univers ouvert), le monde existe déjà. La prémisse n'est pas refaite : Claude écrit seulement la bible de ce tome (ce qui s'y joue, ce qu'il ajoute au monde), puis passe à la suite.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Le point de départ** : Claude relit le brief, l'architecture du message s'il y en a une, une bible déjà commencée, le prompt d'univers, les textes de l'univers et l'établi.
2. **Les pistes de prémisse** : Claude n'en reste jamais à la première idée, qui est aussi la plus commune. Il écrit 3 à 5 pistes, chacune sous un angle différent, choisi selon ton sujet et la distance de transposition retenue. Chaque piste tient en un paragraphe : la prémisse, ce qu'elle permet de raconter, ce qu'elle coûte. Elles sont posées sur l'établi, en un groupe nommé « Prémisses, angles imposés », une carte par piste : tu les vois côte à côte dans la vue Scénario.
3. **Le jugement** : des relecteurs jugent les pistes sur leur originalité et leur incarnation, et sur leur fidélité si ton projet a une source.
4. **Le choix** : c'est toi qui tranches. La prémisse retenue est la meilleure piste, renforcée par ce que les autres avaient de meilleur. Les pistes écartées sont marquées comme écartées sur l'établi et leur raison est notée au journal : une piste abandonnée pour ce tome devient souvent la graine du suivant. La piste retenue entre dans la bible et sa carte quitte l'établi.
5. **La bible** : elle s'écrit section par section, dans l'atelier, au fil de l'eau et non d'un bloc à la fin.
   - Le cadre : quand, où, dans quelle société. Assez pour situer, pas plus.
   - Les mécaniques et leur prix : pour chaque règle du monde (une technologie, un pouvoir, une institution, une contrainte), ce qu'elle permet, ce qu'elle interdit, ce qu'elle coûte à qui s'en sert, comment on peut la contourner et ce que cela coûte encore.
   - Les forces en présence : si ton projet porte un message, chaque position importante devient une force, avec ses raisons et ses aveuglements. Aucune n'a tort sur toute la ligne.
   - Les conventions verrouillées : comment on nomme les choses, la typographie du projet, ce qu'on n'écrit jamais. Elles se décident maintenant, pour ne pas avoir à reprendre des planches plus tard.
   - Les graines : ce qu'on installe sans l'exploiter, pour plus tard, dans une section à part.

   Ce qui appartient au monde (il resservira pour une suite ou un autre medium) va dans l'univers : le prompt d'univers pour ce que chaque génération doit redire (étape 7), un texte de l'univers pour un document du monde qu'on relit (onglet « Textes »). La bible, avec ce qui appartient à ce tome, s'écrit dans un document du projet.
6. **La relecture** : la bible est jugée sur sa cohérence (se contredit-elle ?) et sur son originalité (à quoi ressemble-t-elle ?), puis corrigée, en trois passes au maximum. Au-delà, Claude te livre la meilleure version, avec le verdict honnête et ce qui bloque.
7. **Le prompt d'univers** : Claude écrit en quelques lignes ce qui part avec chaque génération d'image (l'époque, le ton, ce qu'on ne montre jamais).
8. **Le récapitulatif** : la prémisse retenue et pourquoi, les trois ou quatre mécaniques qui structurent le monde, les forces en présence. Claude te dit où lire la bible (le Dossier de l'atelier) et annonce la suite : la direction artistique, avec `/bd-da`.

Ce que tu as validé n'est pas réécrit sans que Claude te le dise. Si ton projet a une source, ce qui vient d'elle reste vrai, même transposé.

Tu peux nommer le projet en lançant la commande. Avec l'option `--auto`, tu ne tranches plus toi-même entre les pistes de prémisse : ce sont les relecteurs qui tranchent, et Claude consigne leur choix.

## Ce que ça crée pour vous

- La bible du monde, lisible dans le Dossier de l'atelier
- Le prompt d'univers
- Les textes du monde, s'il y en a, dans l'onglet « Textes » de l'univers
- Les pistes de prémisse écartées, gardées sur l'établi avec leur raison notée au journal

Ce qui n'est pas fait :

- Aucune image : le monde s'écrit d'abord, il se dessine avec `/bd-da`

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- Un projet dans l'atelier, avec son brief (sans brief, la skill passe d'abord par `/bd-brief`)
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

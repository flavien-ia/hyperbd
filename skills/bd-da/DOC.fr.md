# /bd-da

Pose la direction artistique de ton univers avec l'atelier : un style choisi pour tenir sur tout l'album, ses images de référence, le style des cases, la police et la bible graphique.

## Quand l'utiliser

Quand tu veux décider à quoi ressemblera l'album. Tu peux aussi dire « la direction artistique », « à quoi ça ressemble » ou « le style de l'album ». C'est la deuxième étape de la phase univers, après la bible (`/bd-bible`) et avant les personnages (`/bd-perso`) : `/bd-univers` l'enchaîne de lui-même.

La direction artistique vient avant le récit : c'est elle qui donne envie de continuer, et les personnages se dessineront dans son style.

C'est le premier moment où l'on dépense de l'argent : ici, de vraies images sont générées. Claude annonce toujours un coût avant de le dépenser, et attend ta confirmation.

Si une bible graphique existe déjà, Claude ne la refait pas en silence : il te montre ce qu'elle dit et te demande s'il s'agit de la revoir ou de repartir de zéro.

## Comment ça se passe

Claude montre l'avancement sous la forme d'une courte liste à cocher.

1. **Le point de départ** : Claude relit le projet, le brief, la bible, le récit s'il existe déjà, le style déjà posé dans l'univers s'il y en a un, et regarde si tes clés sont en place. S'il n'a pas d'accès à l'atelier, il t'envoie vers `/start-hyperbd` et s'arrête. Si les clés d'image ne sont pas configurées, il te le dit et s'arrête : rien ne pourra être généré (`/start-hyperbd` fait le tour des clés).
2. **La scène étalon** : toutes les pistes seront générées sur la même scène, c'est ce qui permet de les comparer. Si une scène validée existe déjà (un album repris, une suite) et qu'elle réunit au moins deux personnages et un lieu fort, avec un plan large et un visage, elle sert d'étalon. Sinon, Claude compose une image clé à partir de la prémisse et de la bible : le moment le plus emblématique de l'histoire telle qu'on la devine, avec ses figures (décrites par leur rôle, pas encore par un visage arrêté), son lieu, sa lumière, un plan large et un visage. Il l'écrit en un paragraphe et te la fait valider. Elle est notée au journal (la planche test la rappellera plus tard) et rangée dans la direction artistique.
3. **Le choix du chemin** : la direction artistique se pose dans l'atelier, onglet « Direction artistique » de l'univers. Claude te propose trois chemins, et tu choisis. L'atelier ne montre aucune image de catalogue : à « D'où pars-tu ? », il ouvre deux portes, et les pistes de Claude s'y ajoutent.
   - Partir de tes images (« Partir de mes images »), que Claude te conseille en premier : c'est le chemin le plus sûr vers un style à toi. Tes croquis, tes dessins, tes photos, que tu importes toi-même dans l'atelier, avec quelques mots si tu veux. Ils servent d'inspiration (l'esprit, pas la copie).
   - Composer ton style en mots (« Composer mon style ») : pour chacune des cinq dimensions (trait, couleur, lumière, matière, réalisme), des réponses à cocher et à combiner, puis le texte, que tu retouches. Les familles (ligne claire, roman graphique, gouache et les autres) n'y sont qu'un raccourci, « Préremplir avec une famille… » : elles préremplissent le texte, sans aucune image. Claude t'en conseille deux ou trois selon ton récit et te dit pourquoi, et tu les ajustes ensuite.
   - Construire avec Claude : il te propose 3 à 5 pistes taillées pour ton univers, franchement contrastées, en disant pour chacune pourquoi elle tiendra d'une image à l'autre. Si tu lui as donné des consignes ou importé des images que tu aimes, il en tire ses pistes.

   Sur les trois chemins, Claude ne nomme jamais un artiste ni un auteur à imiter : un style à toi, sans plagiat.
4. **La génération des pistes** (si Claude en propose) : chaque piste est générée en brouillon, en deux images, sur l'image clé. Deux images au moins, parce que c'est l'écart entre les deux qui dit si le style tient. Claude te dit le coût et attend ton feu vert. Si tu as fixé un budget, il n'est pas dépassé, même d'une image. Chaque piste apparaît dans la galerie du point de départ, en violet, sous « Proposées par Claude », avec sa première image.
5. **Le jugement** : chaque piste est jugée sur sa robustesse (tiendra-t-elle sur tout un album ?) et son verdict est écrit sur sa carte, où tu le lis. Claude te dit en clair, pour chaque piste, à quoi elle ressemble, où elle cassera, et son verdict. Les pistes sont aussi regardées en petit, à la taille d'une case : un style qui ne se lit plus en petit ne tiendra pas dans un album.
6. **Ton choix** : tu choisis dans l'atelier. Un clic sur la carte d'une piste écrit le style et t'emmène à « Essayer et garder » ; par l'une des deux portes, c'est « Continuer » qui t'y emmène.
7. **Essayer et garder** : c'est là que la direction artistique se fait. On essaie le style sur l'image clé, un visage, un lieu, un objet (varier les sujets, c'est vérifier qu'il tient), tu gardes ce qui te plaît, et les essais suivants s'appuient sur les images gardées. On s'arrête à deux ou trois images de référence. Tu le fais dans l'atelier, et Claude peut lancer des essais pour toi. C'est toi qui décides quelles images deviennent les références. Il n'y a ni palette ni liste d'interdits : c'est la manière de colorier qui tient un style.
8. **Le verrouillage** : c'est ce qui transforme un choix en règle.
   - Le texte du style, dans la direction artistique. Ton choix d'une carte l'a écrit ; s'il faut l'ajuster, il garde ses cinq lignes (Trait, Couleur, Lumière, Matière, Réalisme).
   - Le style des cases : leurs bords (filet noir, bord de lavis qui se perd dans le blanc, cadre déchiré, pas de cadre), les gouttières (larges, étroites, absentes), le rapport au blanc du papier. Claude le décrit en une ou deux phrases, d'après ce que montrent les images retenues. C'est lui que suivront les cases quand une planche se fabriquera.
   - La bible graphique : le cadre, le style des cases, les codes couleur par fil, les motifs, les négatifs (ce qu'on ne veut pas voir), la police, et ce qui a été écarté avec sa raison. La grammaire de mise en page, le traitement des récitatifs et celui des cris et des onomatopées ne se décident pas ici : leurs sections restent dans la bible, marquées « à trancher ». La planche test (`/bd-planche-test`) les arrêtera la première ; sinon le découpage (`/bd-dialogues`) pour la mise en page, le lettrage (`/bd-lettrage`) pour les deux traitements. Si une bible graphique existait déjà, elle est réécrite, pas doublée, et ce qu'elle a déjà arrêté sur ces points est gardé tel quel.
   - Les images de référence : ce sont celles que tu as gardées à « Essayer et garder », trois au plus. Claude relit chacune contre les négatifs de la bible graphique. Si l'une montre ce que la bible interdit, il te le dit, et c'est toi qui la retires dans la fiche de la direction artistique : il ne la retire pas sans toi.
   - La police du lettrage : le catalogue de l'atelier en propose une vingtaine, libres de droits, avec un aperçu, et Claude te les montre. Une police à toi s'importe dans « Mon compte », onglet « Polices » (« Mes polices », avec l'attestation des droits). C'est un réglage de l'album : tu le trouves dans la vue Planche, bascule « Lettrage », engrenage « Réglages de l'album ». Si des planches sont déjà lettrées, un essai dit d'abord quelles bulles changeraient de forme. Un tome neuf hérite de la police du tome précédent de l'univers. En `--auto`, Claude garde la police héritée ou celle par défaut, ne la change pas de lui-même, et le note au journal.
   - Les pistes perdantes : elles sont écartées avec leur raison, notée au journal, là où elles sont, dans la galerie du point de départ. Elles ne sont écartées sur l'établi que si une image d'essai y avait été posée.
9. **Le récapitulatif** : la piste retenue et pourquoi, ce qu'elle porte, où elle cassera et ce qu'on surveillera, la police, et le coût réellement dépensé. Claude te dit où tout se voit (la direction artistique dans l'univers, la bible graphique dans le Dossier) et annonce la suite : les personnages, avec `/bd-perso`.

Deux garde-fous tout du long. Claude ne monte jamais en qualité pour départager des pistes : la qualité change le rendu, pas la robustesse. Et il ne propose jamais un style « inspiré de » un auteur vivant nommé : il décrit des qualités graphiques, pas une signature à imiter.

Tu peux nommer le projet en lançant la commande, et lui ajouter deux options :

- `--auto` : Claude avance sans attendre tes validations. Il prend comme étalon la scène validée la plus riche en personnages, sinon l'image clé, et te dit laquelle. Des trois chemins, il prend le troisième : il propose ses pistes, sans attendre ton choix. Il ne te pose pas de question à chaque image : le budget que tu donnes au lancement vaut accord et plafond. Pour choisir la piste, il suit le verdict du juge : une seule piste jugée porteuse, c'est elle ; plusieurs, celle qui est la plus robuste ; aucune, il refait un tour avec une description corrigée. Puis il garde l'image de la piste comme image de référence et écrit le style.
- `--budget` suivi d'un montant en dollars : un plafond de dépense, qui n'est jamais dépassé, même d'une image. Il est obligatoire avec `--auto` : sans lui, Claude s'arrête et te le demande.

## Ce que ça crée pour vous

- La direction artistique de l'univers, dans son onglet « Direction artistique » : le texte du style, l'image clé et tes images de référence (trois au plus)
- Le style des cases
- La bible graphique, lisible dans le Dossier de l'atelier
- La police du lettrage de l'album
- Les pistes écartées, avec leur raison notée au journal

Les images des pistes que tu n'as pas gardées sont purgées après trente jours. Celles que tu as gardées vivent dans la direction artistique.

Ce qui n'est pas fait :

- Les personnages ne sont pas dessinés : c'est `/bd-perso`
- Aucune planche n'est produite

## Prérequis

- Un accès à l'atelier (sinon `/start-hyperbd`)
- Tes clés d'image configurées dans l'atelier : sans elles, rien ne peut être généré
- De quoi payer des images : c'est une étape qui coûte de l'argent
- La bible du monde, écrite avec `/bd-bible`
- Node.js sur ton ordinateur (`/start-hyperbd` l'installe s'il manque)

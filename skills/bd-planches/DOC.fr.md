# /bd-planches

Produit en images les planches d'une scène, une par une : les cases d'abord, puis la planche entière qui les intègre, regardée par un juge, validée, avec le coût affiché à chaque pas.

## Quand l'utiliser

Après les dialogues, quand une scène est découpée en planches et en cases et que tu veux la dessiner. Tu peux aussi le demander avec tes mots : « produis les planches », « dessine la scène ».

Ici, chaque tour se paie. Une planche mal préparée coûte le même prix qu'une bonne, et ça se découvre après : c'est pour cela que tout est vérifié avant la moindre dépense.

Ce que tu peux préciser en la lançant :

- **Le projet** : l'album concerné.
- **La scène** (`--scene`) : la scène à produire.
- **Certaines planches seulement** (`--planches`) : pour ne produire ou ne reprendre que celles que tu désignes. Si tu ne désignes ni scène ni planches, Claude te demande, en te proposant la première scène non produite.
- **Le budget** (`--budget`) : en dollars, un plafond de dépense, pas une estimation. L'atteindre arrête la production et rend le bilan de ce qui a été fait. En mode automatique, il vaut accord et plafond : Claude ne te pose pas de question à chaque image, et ne le dépasse jamais.
- **Le mode automatique** (`--auto`) : c'est le juge qui tranche à chaque planche, sans s'arrêter pour toi. Dans ce mode, le budget est obligatoire.

## Comment ça se passe

1. **Les vérifications avant de dépenser** : un accès à l'atelier est enregistré (sinon Claude t'envoie vers `/start-hyperbd` et s'arrête) ; la bible graphique existe et le style est verrouillé ; les variantes des personnages et des décors sont castées sur les planches et ont leurs images de référence étoilées ; les scripts et le gabarit sont posés (les cases, les répliques, l'emplacement de chaque case sur la double page) ; le budget est connu. S'il en manque une, Claude s'arrête et te dit laquelle, en te renvoyant vers `/bd-da`, `/bd-perso`, `/bd-decors` ou `/bd-dialogues`.
2. **L'annonce** : le nombre de planches à produire, le coût estimé, et ce qui a déjà été dépensé sur le projet. En mode guidé, Claude attend ton oui avant la première génération payante.
3. **La qualité des images** : si c'est la première génération du projet, Claude t'annonce les réglages (les cases en qualité moyenne, la planche entière en haute définition), ce que ça coûte, te rappelle que tu peux en changer à tout moment (en le lui demandant, ou dans l'atelier), te demande si ça te convient et note ta réponse au journal. Si tu as déjà choisi, il applique ton choix.
4. **Les cases** : pour chaque planche, dans l'ordre où on la lira, chaque case est dessinée seule, à la forme de son emplacement, avec ses propres personnages et son propre décor. Les cases d'une planche sont lancées ensemble, regardées ensemble, et la meilleure version de chacune est retenue.
5. **La planche entière** : l'atelier pose chaque case retenue à son emplacement exact sur la double page, et la planche est générée à partir de là : la mise en page est respectée, les cases dessinées sont reprises telles quelles, l'encrage, les couleurs et la lumière sont harmonisés, et les cases restées vides sont dessinées d'après le script. C'est l'image qu'on lit et qu'on imprime : elle sort en haute définition par défaut, ou dans la qualité que tu as retenue.
6. **Le regard** : un juge examine l'image en aveugle, sans connaître les intentions, avec les références sous les yeux : les fiches des variantes castées sur cette planche, le décor de la scène, la direction artistique principale, et la planche précédente validée de la même scène, pour la continuité. Seuls les points que le découpage a déclarés bloquants donnent lieu à une correction ; un défaut déclaré toléré est noté, pas corrigé.
7. **Le verdict** : le juge en rend trois (valider, itérer, regénérer), et la retouche est la façon d'itérer quand la correction ne concerne qu'une case.
   - Valider : la version est retenue.
   - Itérer : un défaut localisé. La correction du juge est ajoutée sans toucher au reste. Trois tours par planche au maximum, le coût cumulé affiché à chaque tour.
   - Retoucher : quand la correction ne concerne qu'une case (un visage, une main, un objet, un détail de décor), seule cette case est repeinte sur l'image. Le reste est gardé au pixel près, l'originale reste intacte et la retouche arrive comme une version de plus. C'est le tour le moins cher et le plus sûr.
   - Regénérer : le rendu est à côté. Claude reprend depuis la description de la planche, jamais depuis un « presque ».
8. **Ta décision** : en mode guidé, Claude s'arrête à chaque planche. Tu regardes dans l'atelier et c'est toi qui tranches. En mode automatique, le juge tranche et tout va au journal : chaque planche, son verdict, ses tours, son coût.
9. **La naissance du lettrage** : une fois la planche validée, ses bulles naissent des répliques du script, chacune en haut de la case qui porte sa réplique. Cela n'a lieu qu'une fois : une planche déjà lettrée que l'on regénère garde son lettrage et la place de ses bulles.
10. **Le bilan** : le coût réel (pas l'estimation), les planches validées, celles en attente, celles qui ont demandé plusieurs tours et pourquoi, ce qui reste fragile pour la suite. Une entrée de journal, puis l'annonce de la suite : le lettrage des planches validées (`/bd-lettrage`).

Le texte n'est jamais dessiné dans l'image : l'image lui réserve seulement la place. C'est ce qui permet ensuite de composer les répliques dans la police de l'album, de les traduire, et de sortir un export sans texte pour l'imprimeur.

Par défaut, la planche part toujours de ses cases retenues, comme le bouton « Générer la planche » de l'atelier. Repartir de la seule description, sans les cases, ne se fait que si tu le demandes.

**Quand le fournisseur d'images refuse.** Claude te dit toujours la raison en clair, et ce que ça a coûté.

- Un refus de sécurité : Claude ne relance jamais à l'identique. Il reformule ce que l'image montre en visant le motif nommé (suggérer, mettre hors champ, retirer les mots qui déclenchent, aucune personne réelle, vérifier les références), trois tours au maximum, puis fait la planche autrement (une case, un autre cadrage, un import) et l'écrit au journal.
- Un crédit épuisé, un plafond de facturation atteint ou une clé refusée : Claude arrête la scène proprement et te dit ce qu'il faut faire. Rien n'est marqué comme raté.
- Une limite de débit : Claude attend une minute, une fois.
- Une autre erreur : un nouvel essai, puis Claude te montre le message tel qu'il est.

**Reprendre.** Relancer `/bd-planches` relit l'état de l'album dans l'atelier : quelles planches ont une image, laquelle est validée, ce qui a coûté quoi. Une session interrompue au milieu d'une scène reprend à la planche suivante, sans rien reconstituer.

**Ce que Claude ne fait pas sans te le dire.** Une planche validée n'est pas regénérée sans que ce soit dit et écrit au journal : quelqu'un a peut-être déjà lettré dessus. Une planche dont le lettrage est verrouillé est finie : il n'y touche pas sans ton accord. Et si une planche demande trois tours, c'est presque toujours le script qui est en cause : Claude te le dit au lieu de payer un quatrième tour.

## Ce que ça crée pour vous

- Les images des cases de chaque planche, et l'image de chaque planche entière, visibles dans l'atelier
- Les planches validées de la scène
- Pour chaque planche validée, un lettrage né du script, avec ses bulles en haut de leurs cases
- Au journal : chaque planche produite en mode automatique (verdict, tours, coût), la qualité des images retenue si c'était la première génération, et le bilan de la scène
- Le bilan réel des coûts

Ce qui n'est pas fait : le placement fin des bulles et la validation du lettrage, qui sont le travail de `/bd-lettrage`. Aucun texte n'est dessiné dans les images.

## Prérequis

- Un accès à l'atelier enregistré (`/start-hyperbd`)
- Node.js installé sur ton ordinateur, et une clé d'images configurée dans l'atelier
- Une bible graphique, avec le style verrouillé (`/bd-da`)
- Les variantes des personnages et des décors castées, avec leurs images de référence étoilées (`/bd-perso`, `/bd-decors`)
- Les scripts des planches et leur gabarit, posés par `/bd-dialogues`
- Un budget : ton accord sur le coût estimé en mode guidé, un plafond obligatoire en mode automatique

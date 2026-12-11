#!/usr/bin/env node
// Le client de l'atelier : tout ce que le harnais demande à la plateforme
// passe par ici.
//
// Un seul endroit sait où vit le jeton, comment se forme une adresse, et
// comment on attend une génération. Les skills, elles, décrivent des
// intentions ; elles n'ont jamais à se souvenir d'un en-tête.
//
// Usage :
//   node studio.mjs <commande> [options]
//
//   connect [--url <url>] --token <jeton> [--autre-hote]   enregistre l'accès et le vérifie
//            (--token - : le jeton se lit sur l'entrée standard, masqué dans un terminal)
//            (https obligatoire ; un hôte autre que app.studio-entremondes.fr
//            exige --autre-hote, à ne passer que sur demande de la personne)
//   me                                     qui suis-je, quelles clés j'ai, le tuto
//   parcours [--activer [--projet ID]] [--arreter] [--vu <etape>]   le tuto, étape par étape
//   projects                               mes projets
//   project <id|slug>                      un projet et ce qu'il permet
//   new-project --title T [--universe ID]  créer un projet de bande dessinée
//   rename <projet> --title T              changer le titre de travail
//   style-cases <projet> [--set "..."]     le style de case de l'album (bords, gouttières,
//                                          blanc) : il part avec la consigne du gabarit
//   universe <projet>                      personnages, décors, styles
//   planches <projet>                      l'album, dans l'ordre (numéros de l'atelier,
//                                          cadenas, couverture à plat, dernier échec)
//   planche <id>                           une planche en détail
//   create-planche <projet> [--title T] [--after ID] [--separator]
//                  [--kind couverture|quatrieme]  (uniques, place fixe)
//   drop-planche <plancheId>               retirer une planche de l'album
//   telecharger <url> --out F           une image du stockage de l'atelier, pour un juge (https, R2 ou l'atelier, vraie image)
//   rendu <plancheId> --out f.png          la planche lettrée, en image
//         [--largeur 1536] [--locale en [--brouillon]] [--sans-texte] [--calque]
//         (--brouillon : la traduction telle qu'elle est écrite, avant validation)
//         [--repere] (grille chiffrée, cases et bulles numérotées : pour placer)
//   write <planche> --file <json>          écrit titre / script / casting
//   a-plat <couverture>                    la couverture devient une couverture à plat
//                                          (4e + dos + 1re, pour un album cartonné)
//   dos <couverture> --mm 14               la largeur du dos d'une couverture à plat
//   generate <planche> [--n 1] [--quality medium] [--mode planche|case] [--case ID]
//            [--gabarit habille|schema|aucun] (planche entière : par défaut, elle
//             part de ses cases dès qu'une case est retenue, posées à leur
//             place dans le gabarit ; « aucun » = le prompt seul)
//            (le texte ne se dessine jamais dans l'image : le lettrage le pose)
//            [--model gpt-image-2.5-flare|gpt-image-2.5-sunburst]
//            [--size WxH] (omise : celle de l'atelier, case et couverture comprises)
//                      [--extra "..."] [--wait]
//   generation <id>                        où en est une génération
//   retouch <variante> --consigne "..." [--case ID | --rect x,y,w,h]
//           [--quality medium] [--wait]    repeint une zone, garde le reste
//   validate <variante> [--case ID]        retenir une variante (relancer ne défait rien)
//   unvalidate <variante> [--case ID]      retirer la validation
//   upscale <variante> [--scale 2|4]       agrandir (Topaz)
//   lettrage <planche> [--locale xx]       lire le lettrage (d'une langue, avec --locale)
//   derive-lettrage <planche> [--positional] [--remplacer] [--rederiver]
//                  (une fois : ensuite le lettrage fait foi, et un lettrage
//                   retouché depuis ne se re-dérive qu'avec --rederiver)
//   set-lettrage <planche> [--text-file F] [--file bulles.json] [--locale xx]
//                          [--valider|--devalider]
//                  (--text-file seul : les bulles suivent le texte, comme à la frappe)
//   qr <planche> (--source ID | --url U) [--x 0.5 --y 0.5] [--px 153]
//                [--style etoiles|ronds] [--info] [--locale xx]
//                                          poser un QR (et son icône « i »)
//   folios <projet> [--actif|--off] [--style S] [--position P] [--taille s|m|l]
//                   [--couleur C] [--police P] [--depart N] [--masquer id,id]
//                   [--lecture|--sans-lecture]   les numéros de page de l'album
//   police <projet> [--set ID] [--essai]   la police du lettrage de l'album (un réglage du projet) :
//                                          sans option, la lire (catalogue, typothèque, bulles à revoir) ;
//                                          --set la change et marque « à revoir » les bulles déformées,
//                                          --essai n'en rend que le bilan
//   locales <projet>                       les langues, et où elles en sont
//   add-locale <projet> --locale xx        ouvre une langue : copie la source de chaque planche
//   drop-locale <projet> --locale xx       retire une langue de tout l'album (la source reste)
//   repliques <projet> [--scene <id>] [--planche <id>] [--scripts]
//                                          les répliques du script, case par case
//                                          (--scripts ajoute le découpage : en-tête, ambiance, script des cases)
//   shares <projet>                        les liens de lecture
//   retours <projet> [--tous]              les retours des relecteurs non traités, planche
//                                          par planche (--tous : les traités aussi)
//   share-locale <lienId> [--locale xx]    la langue qu'un lien sert
//   versions <projet>                      les versions figées de l'album
//   new-version <projet> [--label V1] [--note "..." | --note-file F]   figer l'album
//   share-version <lienId> (--version ID | --en-cours)   ce qu'un lien donne à lire
//   costs <projet>                         ce que le projet a coûté
//   archive <projet> [--out F.zip]         tout le projet (lignes, fichiers, univers) dans un .zip,
//                                          réimportable dans l'atelier (« Importer un projet »)
//   export-planche <planche> [--out F.zip] une planche entière (générations, variantes,
//                                          lettrage, versions) dans un .zip, le même que
//                                          le bouton « Exporter » de la planche
//   import-planche <planche> --archive F.zip   rejoue une archive de planche (faite ici ou
//                                          par l'atelier) ; l'ancien contenu part dans ses versions
//   import-image <planche> --file F [--valider]   une image finie devient une variante
//                                          « importée » de la planche (--valider : la retenir)
//   members <projet>                       qui travaille sur le projet, et avec quel rôle
//   invite <projet> --email E [--role editor|viewer] [--cles-proprietaire]
//                                          inviter un compte existant (propriétaire seul ;
//                                          --cles-proprietaire : il génère sur vos clés)
//
//   -- le récit (le fil de la vue Scénario) --
//   nodes <projet> [--ecartes]             les scènes, les chapitres, les liens (sans les corps)
//   node <id>                              un bloc, corps compris
//   new-node <projet> --file <json>        poser une scène ou un chapitre
//   scenario <projet> --file <json>        poser un lot de scènes, de chapitres et de rappels
//                                          (sans --file : lit le récit, comme `nodes`). Le
//                                          serveur place tout : jamais de positions. Un bloc
//                                          libre d'un lot part sur l'établi.
//   write-node <id> --file <json>          écrire un bloc
//   set-status <id> --status S [--raison R] valider ou écarter
//   promote <id> [--acte]                  une note devient une scène (un chapitre avec --acte)
//   reorder-scenes <projet> --file <json>  l'ordre du récit
//   node-image <id> --file <image.png>     déposer un fichier sur un bloc image
//   drop-node <id>                         retirer un bloc du scénario (corbeille, 30 jours)
//   edges <projet>                         les liens
//   new-edge --from A --to B [--type T] [--label L]
//   drop-edge <id>
//   docs <projet> [--kind K]               les textes du projet
//   doc <id>                               un texte, corps compris
//   new-doc <projet> --file <json>         en écrire un
//   new-doc <projet> --kind K --title T --body-file F.md   (le même, depuis un .md)
//   write-doc <id> --file <json>           le réécrire
//   write-doc <id> --body-file F.md [--title T]
//
//   -- l'établi (le bac à sable du projet, au-dessus du fil) --
//   etabli <projet> [--ranges] [--ecartees]   les cartes (idées, répliques)
//   etabli-add <projet> --texte "..." [--genre idee|replique] [--groupe G]
//   etabli-add <projet> --file cartes.json    { cartes: [{ texte, genre?, groupe? }] } (1 à 60)
//                                          le serveur les place ; posées par Claude, ce sont
//                                          des propositions (pointillé, Retenir / Écarter)
//   etabli-set <carteId> [--texte T] [--genre G] [--statut a-voir|retenue|ecartee]
//   etabli-ranger <projet> --ids a,b (--scene <id> | --apres <id> | --debut | --fin) [--titre T]
//                                          des cartes passent dans le récit : une scène neuve,
//                                          ou une scène complétée (un groupe fait UNE scène)
//   etabli-image <projet> --essai-image <id> [--texte T]   poser une image d'essai sur l'établi
//   drop-etabli <carteId>                  une carte à la corbeille
//   set-project <projet> --planches-visees N   le format visé de l'album (le fil le compte)
//   journal <projet> [--limite N]          les décisions
//   journal-add <projet> --file <json>     en consigner une
//   version <projet>                       le numéro du dernier changement
//   changes <projet> [--since N]           ce qui a changé
//
//   -- le laboratoire (images sans planche) --
//   essai <projet> --prompt-file F [--kind K] [--label L] [--n 1]
//         [--quality low] [--size WxH|paysage|portrait|carre]
//         [--refs id,id] [--essais id,id] [--entree <variante>] [--geste G] [--wait]
//         (--prompt "..." pour un prompt court ; --prompt-file dès qu'il a
//          des paragraphes, des guillemets ou des accents ; --entree vise un
//          élément de l'univers : ses images vont à son atelier de création ;
//          --geste dit l'étape qu'elles servent :
//          en-pied puis references (personnage), angle puis angles (lieu),
//          motif (objet), piste et epreuve (direction artistique))
//   essais <projet> [--kind K]             ce que le laboratoire a produit
//   essai-detail <id>                      un essai et ses images
//   keep <imageId> [--off]                 retenir une image (survit à la purge)
//   promote-image <imageId> --entry <id> [--role reference|planche] [--etoile]
//                                          la verser dans l'univers : --role valide l'étape
//                                          (la première image, la planche ; l'étoile suit
//                                          d'elle-même), --etoile la garde comme image de
//                                          référence (une direction artistique)
//   drop-essai <id>
//   drop-essai-image <imageId>             supprimer pour de bon une image ÉCARTÉE
//                                          (comme depuis la corbeille du tableau de bord)
//
//   -- l'atelier de création (les éléments de l'univers) --
//   prompt-element <projet> <entrée> [--geste G]
//                                          le prompt assemblé par l'atelier (style, description,
//                                          consigne) et ses références : en-pied, references,
//                                          portrait, angle, angles, motif, faces, libre
//   candidates <projet> <entrée>           les images d'essai à juger pour cet élément
//   verdict <essaiId> --texte "..."        écrire son verdict sur un essai (l'auteur le lit)
//   ecarter <imageId> [--reprendre]        écarter une candidate (ou la reprendre)
//
//   -- les univers --
//   univers                                les siens, et les univers ouverts des autres
//   universe-prompt <projet> [--file F.md] le prompt d'univers (ce qui part avec chaque
//                                          génération) ; --file l'écrit
//   derive <universId> [--inventaire]      partir d'un univers ouvert en le COPIANT chez soi
//                                          (--inventaire : ce que la copie emporterait)
//   copie <universId> [--attendre]         la copie des images ; --attendre la mène à son terme
//
//   -- écrire dans la bibliothèque de l'univers --
//   new-entry <projet> --kind K --name N [--parent id] [--color hex]
//             [--snippet "..." | --snippet-file F]   (le portrait visuel, pour l'image)
//             [--fiche "..." | --fiche-file F.md]    (qui il est, ce qu'il veut : pour le récit)
//             [--proposition]                        Claude PROPOSE : l'auteur retient ou
//                                                    écarte dans l'univers (onglet Personnages)
//   entry <projet> <entryId>                une entrée entière, fiche comprise
//   set-entry <projet> <entryId> --file patch.json
//   drop-entry <projet> <entryId>
//   entry-image <projet> <entryId> --file image.png    dépose et inscrit
//   star <projet> <imageId> [--on|--off]               l'étoile (max 3) : --on ou --off pose
//                                                      l'état voulu, sans rien ne bascule
//   image-role <projet> <imageId> --role reference|planche|aucun
//                                                      le rôle d'une image déjà dans l'univers
//                                                      (valider une image importée à une étape)
//   drop-image <projet> <imageId>
//
//   -- les sources (ce à quoi les affirmations de l'album renvoient) --
//   sources <projet>                       la liste, sans les fiches
//   source <id>                            une source, fiche comprise
//   new-source <projet> --file s.json      { title, slug?, url?, replique?, body? }
//   write-source <id> --file patch.json
//   drop-source <id>
//   sources-public <projet> [--off]        ouvrir (ou fermer) la page publique
//   sources-public <projet> --etat         est-elle ouverte ?
//
//   -- l'ancien cadre de génération (hérité : la direction artistique n'y vit plus) --
//       (La direction artistique vit dans l'entrée de style principale de
//        l'univers : son texte par set-entry, ses images de référence étoilées ;
//        et dans le style des cases, par style-cases.)
//   get-template <projet>                  l'ancien cadre, s'il en reste un
//   set-template <projet> --file cadre.txt [--label "DA v2"] [--double-page "..."]
//
//   -- les travaux longs (agrandissement, fond perdu, exports) --
//   upscale-batch <projet> [--dpi 300 [--rognage 210x297] | --scale 2|4] [--model M]
//                 [--planches id,id | --pages "1-5, 8"] [--force] [--yes] [--wait]
//                                          sans --yes : chiffre, ne lance rien
//   fond-perdu <projet> [--rognage 210x297] [--fond-perdu 3] [--rembord 15]
//              [--planches id,id | --pages "..."] [--yes] [--wait]
//                                          le fond perdu génératif (Bria), chiffré d'abord
//   jobs <projet>                          les travaux du projet
//   job <id>                               où en est un travail
//   job-continue <id>                      relancer une tranche arrêtée
//   job-cancel <id>
//   preflight <projet> [--rognage 210x297] [--fond-perdu 3] [--rembord 15] [--locale xx]
//                                          le contrôle avant tirage, et le devis
//   export <projet> --kind avec-texte|sans-texte|calques|pdf|master
//          master : [--etape assemblage|final] [--methode miroir|bria]
//                   [--rognage 210x297] [--fond-perdu 3] [--sans-traits] [--rgb]
//                   [--exige-upscale] [--rembord 15]
//          [--locale xx] [--planches id,id | --pages "1-5, 8, couv, 4e"] [--wait]
//
// Sortie : JSON sur stdout (exit 0), ou `{ "erreur": ... }` (exit 1). Un échec
// de génération ou d'essai y ajoute `raison`, `conduite` et, pour un refus de
// sécurité, ses `motifs` : c'est sur eux qu'une reformulation doit porter.

import { readFileSync, writeFileSync, mkdirSync, existsSync, realpathSync, chmodSync } from "node:fs";
import { homedir } from "node:os";
import { join, dirname, resolve, sep } from "node:path";

/** Le fichier d'accès vit hors du projet : un jeton n'a rien à faire dans un dépôt. */
const FICHIER_ACCES = join(homedir(), ".hyperbd", "acces.json");

/**
 * Branché au connecteur de l'atelier : le jeton de session (une heure) que
 * Claude obtient par l'outil `jeton_session` et passe à chaque appel, en
 * variable d'environnement. Il n'est jamais écrit sur le disque.
 */
function accesDeSession() {
  const jeton = process.env.STUDIO_SESSION?.trim();
  return jeton ? { url: `https://${ATELIER_OFFICIEL}`, token: jeton, session: true } : null;
}

function lireAcces() {
  const session = accesDeSession();
  if (session) return session;
  if (!existsSync(FICHIER_ACCES)) {
    throw new Error(
      "Aucun accès : appeler l'outil jeton_session du connecteur studio-entremondes, puis relancer la même commande précédée de STUDIO_SESSION=<le jeton> (sans jamais l'écrire dans un fichier). Si le connecteur n'est pas branché : `/start-hyperbd`.",
    );
  }
  return JSON.parse(readFileSync(FICHIER_ACCES, "utf8"));
}

/**
 * Le jeton lu sur l'entrée standard (`--token -`) : il n'apparaît alors ni dans
 * la ligne de commande ni dans la liste des processus. Dans un terminal, il se
 * tape (ou se colle) sans s'afficher ; sinon, il se lit d'un tuyau.
 */
async function lireJetonEntree() {
  const entree = process.stdin;
  if (entree.isTTY) {
    process.stderr.write("Colle ton jeton d'accès (il ne s'affiche pas), puis Entrée : ");
    entree.setRawMode(true);
    entree.resume();
    entree.setEncoding("utf8");
    const jeton = await new Promise((resoudre, rejeter) => {
      let tape = "";
      entree.on("data", (morceau) => {
        for (const c of morceau) {
          if (c === "\r" || c === "\n") return resoudre(tape);
          const code = c.charCodeAt(0);
          if (code === 3) return rejeter(new Error("Saisie du jeton annulée."));
          if (code === 127 || code === 8) tape = tape.slice(0, -1);
          else tape += c;
        }
      });
    }).finally(() => {
      entree.setRawMode(false);
      entree.pause();
      process.stderr.write("\n");
    });
    return jeton.trim();
  }
  let tout = "";
  entree.setEncoding("utf8");
  for await (const morceau of entree) tout += morceau;
  return tout.trim();
}

function ecrireAcces(acces) {
  mkdirSync(dirname(FICHIER_ACCES), { recursive: true });
  writeFileSync(FICHIER_ACCES, JSON.stringify(acces, null, 2) + "\n", {
    mode: 0o600,
  });
  // `mode` ne vaut qu'à la création : un fichier qui existait déjà garde ses
  // droits d'avant. On les resserre à chaque écriture. (Sous Windows, ce mode
  // ne protège rien : le fichier tient par les droits du profil utilisateur.)
  try {
    chmodSync(FICHIER_ACCES, 0o600);
  } catch {
    // Système de fichiers sans droits Unix : rien de plus à faire ici.
  }
}

/**
 * Une erreur qui en dit plus que son message.
 *
 * Un refus de génération n'est pas un échec comme un autre : l'atelier dit sa
 * raison, la conduite à tenir (reformuler, s'arrêter, attendre) et, pour un
 * refus de sécurité, les motifs nommés. Les perdre en route laissait l'agent
 * reformuler à l'aveugle.
 */
class ErreurDetaillee extends Error {
  constructor(message, details) {
    super(message);
    this.details = details;
  }
}

/** L'échec d'une génération ou d'un essai, tel que l'atelier le décrit. */
function echec(quoi, cle, id, erreur, messageBrut) {
  const message = erreur
    ? `${erreur.titre} : ${erreur.explication}`
    : (messageBrut ?? `${quoi} a échoué.`);
  return new ErreurDetaillee(message, {
    [cle]: id,
    ...(erreur
      ? {
          raison: erreur.raison,
          conduite: erreur.conduite,
          ...(erreur.motifs?.length ? { motifs: erreur.motifs } : {}),
          ...(erreur.reference ? { reference: erreur.reference } : {}),
        }
      : {}),
    ...(messageBrut && erreur ? { brut: messageBrut } : {}),
  });
}

/** L'atelier officiel. Toute autre adresse se demande explicitement. */
const ATELIER_OFFICIEL = "app.studio-entremondes.fr";

/**
 * L'adresse à qui l'on confie le jeton. HTTPS obligatoire (sauf la machine
 * elle-même, pour un atelier de développement) ; un autre hôte que l'atelier
 * officiel n'est accepté que s'il a été demandé explicitement à la connexion
 * (`connect --autre-hote`, noté dans le fichier d'accès).
 */
function adresseAtelier(url, autreHote) {
  let u;
  try {
    u = new URL(String(url));
  } catch {
    throw new Error(`Adresse de l'atelier illisible : ${url}`);
  }
  const locale = ["localhost", "127.0.0.1", "[::1]"].includes(u.hostname);
  if (u.protocol !== "https:" && !(u.protocol === "http:" && locale)) {
    throw new Error("Refusé : l'atelier se joint en https (seule la machine elle-même, localhost, peut être en http).");
  }
  if (u.username || u.password) throw new Error("Refusé : pas d'identifiants dans l'adresse de l'atelier.");
  if (u.hostname !== ATELIER_OFFICIEL && !autreHote) {
    throw new Error(
      `Refusé : ${u.hostname} n'est pas l'atelier officiel (${ATELIER_OFFICIEL}). Un autre atelier ne se relie que sur demande expresse de la personne (\`connect --autre-hote\`).`,
    );
  }
  return u.href.replace(/\/$/, "");
}

async function appel(chemin, options = {}) {
  const { url, token, autreHote } = options.acces ?? lireAcces();
  const base = adresseAtelier(url, autreHote === true);
  const reponse = await fetch(`${base}/api/v1${chemin}`, {
    method: options.method ?? "GET",
    headers: {
      authorization: `Bearer ${token}`,
      ...(options.body ? { "content-type": "application/json" } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const texte = await reponse.text();
  let data;
  try {
    data = texte ? JSON.parse(texte) : {};
  } catch {
    throw new Error(`Réponse illisible (${reponse.status}) : ${texte.slice(0, 200)}`);
  }
  if (!reponse.ok) {
    if (reponse.status === 401 && process.env.STUDIO_SESSION) {
      throw new Error(
        "Jeton de session périmé (il dure une heure) ou accès retiré : en redemander un par l'outil jeton_session du connecteur studio-entremondes, puis relancer.",
      );
    }
    const m = data?.error?.message ?? `HTTP ${reponse.status}`;
    /**
     * Le DÉTAIL, pas seulement le message.
     *
     * L'atelier renvoie les champs fautifs (« status : valeur attendue parmi
     * idee, discute, valide, ecarte ») ; les jeter laissait « Requête
     * invalide. » tout seul, et un agent n'a plus qu'à deviner lequel des
     * quarante champs il a mal rempli. Chaque devinette est un aller-retour.
     */
    const d = data?.error?.details;
    throw new Error(d ? `${m} ${JSON.stringify(d)}` : m);
  }
  return data;
}

/** Options de ligne de commande : `--cle valeur` et `--drapeau`. */
function opts(args) {
  const o = {};
  for (let i = 0; i < args.length; i++) {
    if (!args[i].startsWith("--")) continue;
    const cle = args[i].slice(2);
    const suivant = args[i + 1];
    if (suivant && !suivant.startsWith("--")) {
      o[cle] = suivant;
      i++;
    } else {
      o[cle] = true;
    }
  }
  return o;
}

/**
 * Attend qu'une génération aboutisse.
 *
 * Le rythme est lâche à dessein : une image se fabrique en minutes, interroger
 * toutes les secondes ne la ferait pas arriver plus vite et ferait du bruit
 * pour rien.
 */
async function attendre(generationId, { intervalleMs = 8000, maxMs = 900000 } = {}) {
  const debut = Date.now();
  for (;;) {
    const { generation, outputs } = await appel(`/generations/${generationId}`);
    if (generation.status === "done") return { generation, outputs };
    if (generation.status === "error") {
      throw echec("La génération", "generationId", generationId, generation.erreur, generation.errorMessage);
    }
    if (Date.now() - debut > maxMs) {
      throw new Error(
        `Toujours en cours après ${Math.round(maxMs / 60000)} minutes : ` +
          `suivre \`generation ${generationId}\`.`,
      );
    }
    await new Promise((r) => setTimeout(r, intervalleMs));
  }
}

/** Même attente que pour une génération : un essai se fabrique en minutes. */
async function attendreEssai(essaiId, { intervalleMs = 8000, maxMs = 900000 } = {}) {
  const debut = Date.now();
  for (;;) {
    const { essai, images } = await appel(`/essais/${essaiId}`);
    if (essai.status === "done") return { essai, images };
    if (essai.status === "error") {
      throw echec("L'essai", "essaiId", essaiId, essai.erreur, essai.errorMessage);
    }
    if (Date.now() - debut > maxMs) {
      throw new Error(
        `Toujours en cours : suivre \`essai-detail ${essaiId}\`.`,
      );
    }
    await new Promise((r) => setTimeout(r, intervalleMs));
  }
}

const [, , commande, ...reste] = process.argv;

/**
 * Un fichier texte, en fins de ligne Unix. Écrit sous Windows, il arrive en
 * CRLF : un lettrage, un prompt ou une bible n'ont que faire de ces retours
 * chariot, qui fausseraient toute comparaison de texte côté atelier.
 */
function lireTexte(chemin) {
  return readFileSync(deposable(chemin), "utf8").replace(/\r\n?/g, "\n");
}

/**
 * Un fichier qu'on accepte d'envoyer à l'atelier.
 *
 * Tout ce que lit une option `--file` (ou `--prompt-file`, `--snippet-file`...)
 * part sur le réseau. Le dossier `~/.hyperbd` porte le jeton et les mises à
 * jour : rien de ce qu'il contient ne doit pouvoir être déposé, même par un
 * chemin détourné (lien symbolique, `..`), d'où la comparaison des chemins
 * résolus.
 */
function deposable(chemin) {
  const reel = (p) => {
    try {
      return realpathSync.native(p);
    } catch {
      return resolve(p);
    }
  };
  const norme = (p) => (process.platform === "win32" ? p.toLowerCase() : p);
  const fichier = norme(reel(String(chemin)));
  const interdit = norme(reel(join(homedir(), ".hyperbd")));
  if (fichier === interdit || fichier.startsWith(interdit.endsWith(sep) ? interdit : interdit + sep)) {
    throw new Error("Refusé : ce fichier est dans le dossier d'accès de HyperBD (~/.hyperbd), qui ne s'envoie jamais à l'atelier.");
  }
  // Les secrets ordinaires d'une machine : un .env, une clé SSH ou un
  // certificat ne partent jamais, même si l'agent se trompe de chemin.
  const morceaux = fichier.split(/[\\/]/).map((m) => m.toLowerCase());
  const nom = morceaux[morceaux.length - 1] ?? "";
  if (
    /^\.env(\..*)?$/.test(nom) ||
    /^id_[a-z0-9_-]+(\.pub)?$/.test(nom) ||
    /\.(pem|key|p12|pfx|ppk|kdbx)$/.test(nom) ||
    morceaux.some((m) => [".ssh", ".aws", ".gnupg", ".kube", ".docker"].includes(m))
  ) {
    throw new Error(`Refusé : ${nom} ressemble à un fichier secret (.env, clé SSH, certificat), qui ne s'envoie jamais à l'atelier.`);
  }
  return chemin;
}

/**
 * Le type d'une image, lu dans ses premiers octets et pas dans son extension :
 * seul un vrai PNG, JPEG ou WebP part vers le stockage.
 */
function typeImage(octets, permis = ["png", "jpeg", "webp"]) {
  const debut = (...b) => b.every((x, i) => octets[i] === x);
  let type = null;
  if (octets.length > 8 && debut(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) type = "png";
  else if (octets.length > 3 && debut(0xff, 0xd8, 0xff)) type = "jpeg";
  else if (octets.length > 12 && octets.toString("latin1", 0, 4) === "RIFF" && octets.toString("latin1", 8, 12) === "WEBP") type = "webp";
  if (!type || !permis.includes(type)) {
    throw new Error(`Refusé : ce fichier n'est pas une image ${permis.map((p) => ({ png: "PNG", jpeg: "JPEG", webp: "WebP" })[p]).join(", ")} (signature lue dans le fichier, pas dans son nom).`);
  }
  return { type: `image/${type}`, ext: type === "jpeg" ? "jpg" : type };
}

/** Un texte depuis un fichier, ou depuis l'option elle-même. */
function texteDe(option, optionFichier) {
  if (typeof o[optionFichier] === "string") return lireTexte(o[optionFichier]);
  if (typeof o[option] === "string") return o[option];
  return undefined;
}

/** Le format rogné d'une page simple (`--rognage 210x297`, en mm), s'il est donné. */
function rognageDe() {
  if (typeof o.rognage !== "string") return {};
  const [largeurMm, hauteurMm] = o.rognage.split("x").map(Number);
  if (!Number.isFinite(largeurMm) || !Number.isFinite(hauteurMm)) {
    throw new Error("--rognage s'écrit largeurxhauteur, en millimètres : 210x297.");
  }
  return { rognage: { largeurMm, hauteurMm } };
}

const o = opts(reste);
const positionnels = reste.filter((a) => !a.startsWith("--"));
const arg = (i) => {
  const valeurs = [];
  for (let k = 0; k < reste.length; k++) {
    if (reste[k].startsWith("--")) {
      if (reste[k + 1] && !reste[k + 1].startsWith("--")) k++;
      continue;
    }
    valeurs.push(reste[k]);
  }
  return valeurs[i];
};

/**
 * Attend qu'un travail long se termine.
 *
 * Les tranches s'enchaînent toutes seules : on ne fait que regarder. Si rien
 * ne bouge pendant longtemps, on relance une tranche plutôt que d'abandonner,
 * parce qu'une tranche morte se ressuscite par un simple appel.
 */
async function attendreJob(jobId, maxMs = 900000) {
  const debut = Date.now();
  let dernierMouvement = Date.now();
  let dernierFait = -1;
  while (Date.now() - debut < maxMs) {
    await new Promise((r) => setTimeout(r, 3000));
    const { job } = await appel(`/jobs/${jobId}`);
    if (job.progress?.fait !== dernierFait) {
      dernierFait = job.progress?.fait;
      dernierMouvement = Date.now();
    }
    if (job.status === "done" || job.status === "cancelled") return { job };
    if (job.status === "error") return { job };
    if (Date.now() - dernierMouvement > 120000) {
      await appel(`/jobs/${jobId}/continue`, { method: "POST" });
      dernierMouvement = Date.now();
    }
  }
  return { job: { id: jobId, status: "timeout" } };
}

const commandes = {
  async connect() {
    const url = typeof o.url === "string" ? o.url : `https://${ATELIER_OFFICIEL}`;
    if (typeof o.token !== "string") {
      throw new Error("Il faut --token <jeton>, ou --token - pour le lire sur l'entrée standard.");
    }
    const token = o.token === "-" ? await lireJetonEntree() : o.token;
    if (!token) throw new Error("Jeton vide.");
    const autreHote = o["autre-hote"] === true;
    const acces = { url: adresseAtelier(url, autreHote), token, ...(autreHote ? { autreHote: true } : {}) };
    // On vérifie AVANT d'enregistrer : un accès sauvegardé doit être un accès
    // qui marche, sinon l'erreur ressortirait plus tard, loin de sa cause.
    const moi = await appel("/me", { acces });
    ecrireAcces(acces);
    return { ok: true, fichier: FICHIER_ACCES, ...moi };
  },
  me: () => appel("/me"),

  /**
   * Le parcours d'accueil : ses quatre étapes (le harnais, les clés et la
   * connexion, le premier univers, le premier projet), avec pour chacune le
   * texte du Guide de l'atelier et celui du harnais, ce qui est fait (dérivé
   * des données) et l'étape courante. `--activer` lance le tuto, `--arreter`
   * le suspend, `--vu` confirme la seule étape que l'atelier ne peut pas
   * constater lui-même (l'installation du harnais).
   */
  parcours: () => {
    if (o.activer) {
      return appel("/parcours", {
        method: "POST",
        body: {
          action: "activer",
          ...(typeof o.projet === "string" ? { projetId: o.projet } : {}),
        },
      });
    }
    if (o.arreter) {
      return appel("/parcours", { method: "POST", body: { action: "arreter" } });
    }
    if (typeof o.vu === "string") {
      return appel("/parcours", { method: "POST", body: { action: "vu", etape: o.vu } });
    }
    return appel("/parcours");
  },
  projects: () => appel("/projects"),
  project: () => appel(`/projects/${arg(0)}`),

  /** Le titre de travail change ; l'adresse (le slug) reste. */
  rename() {
    if (typeof o.title !== "string" || !o.title.trim()) throw new Error("Il faut --title <nouveau titre>.");
    return appel(`/projects/${arg(0)}`, { method: "PATCH", body: { title: o.title.trim() } });
  },

  /**
   * Le style de case de l'album : bords des cases, gouttières, rapport au
   * blanc. Le gabarit envoyé à l'IA ne dit que la position des cases ; ce
   * style dit comment les dessiner. Il se pose à la direction artistique.
   */
  async "style-cases"() {
    if (typeof o.set === "string") {
      await appel(`/projects/${arg(0)}`, { method: "PATCH", body: { styleCases: o.set } });
    }
    const { project } = await appel(`/projects/${arg(0)}`);
    return { styleCases: project?.styleCases ?? null };
  },

  /** Un projet neuf. Sans --universe, l'atelier lui ouvre un univers à lui. */
  "new-project"() {
    if (typeof o.title !== "string" || !o.title.trim()) throw new Error("Il faut --title <titre de travail>.");
    return appel("/projects", {
      method: "POST",
      body: {
        title: o.title.trim(),
        kind: typeof o.kind === "string" ? o.kind : "bd",
        ...(typeof o.universe === "string" ? { universeId: o.universe } : {}),
      },
    });
  },
  universe: () => appel(`/projects/${arg(0)}/universe`),
  planches: () => appel(`/projects/${arg(0)}/planches`),
  planche: () => appel(`/planches/${arg(0)}`),
  costs: () => appel(`/projects/${arg(0)}/costs`),

  /**
   * L'archive complète du projet (lignes, fichiers, univers) dans un .zip, à
   * garder sur cette machine : la même que « Exporter le projet » de
   * l'atelier, réimportable par « Importer un projet ». Réservé au
   * propriétaire. L'avancement s'écrit sur stderr.
   */
  async archive() {
    const { exporterProjet } = await import("./archive-projet.mjs");
    const { resolve } = await import("node:path");
    const sortie = resolve(typeof o.out === "string" ? o.out : `${arg(0)}-archive.zip`);
    return exporterProjet({
      appel,
      projet: arg(0),
      sortie,
      onProgres: (t) => process.stderr.write(`${t}
`),
    });
  },

  /** Une planche entière dans un .zip, réimportable ici ou dans l'atelier. */
  async "export-planche"() {
    const { exporterPlanche } = await import("./archive-planche.mjs");
    const sortie = resolve(typeof o.out === "string" ? o.out : `planche-${arg(0)}.zip`);
    deposable(sortie);
    return exporterPlanche({
      appel,
      planche: arg(0),
      sortie,
      onProgres: (t) => process.stderr.write(`${t}\n`),
    });
  },

  /** Rejoue une archive de planche ; ce que la planche avait part dans ses versions. */
  async "import-planche"() {
    if (typeof o.archive !== "string") throw new Error("Il faut --archive <fichier.zip>.");
    const { importerPlanche } = await import("./archive-planche.mjs");
    return importerPlanche({
      appel,
      planche: arg(0),
      archive: deposable(o.archive),
      onProgres: (t) => process.stderr.write(`${t}\n`),
    });
  },

  /** Une image finie devient une variante « importée » de la planche. */
  async "import-image"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'une image>.");
    const octets = readFileSync(deposable(o.file));
    const { type, ext } = typeImage(octets);
    const { key, uploadUrl } = await appel(`/planches/${arg(0)}/upload`, {
      method: "POST",
      body: { contentType: type, ext },
    });
    const envoi = await fetch(uploadUrl, { method: "PUT", headers: { "content-type": type }, body: octets });
    if (!envoi.ok) throw new Error(`Dépôt refusé (${envoi.status}).`);
    const { outputIds } = await appel(`/planches/${arg(0)}/imports`, { method: "POST", body: { keys: [key] } });
    if (o.valider === true) await appel(`/outputs/${outputIds[0]}/validate`, { method: "POST", body: {} });
    return { ok: true, variante: outputIds[0], validee: o.valider === true };
  },

  members: () => appel(`/projects/${arg(0)}/members`),

  invite() {
    if (typeof o.email !== "string") throw new Error("Il faut --email <adresse du compte>.");
    return appel(`/projects/${arg(0)}/members`, {
      method: "POST",
      body: {
        email: o.email,
        ...(typeof o.role === "string" ? { role: o.role } : {}),
        useOwnerKeys: o["cles-proprietaire"] === true,
      },
    });
  },
  lettrage: () =>
    appel(
      `/planches/${arg(0)}/lettrage${
        typeof o.locale === "string" ? `?locale=${o.locale}` : ""
      }`,
    ),

  /** Les langues de l'album, et où chacune en est. */
  locales: () => appel(`/projects/${arg(0)}/locales`),

  /**
   * Ouvre une langue sur l'album : chaque planche qui a un lettrage source
   * reçoit une copie (même géométrie, mêmes textes, non validée) ; on la
   * traduit ensuite planche par planche. Les planches déjà traduites ne
   * bougent pas.
   */
  "add-locale": () => {
    if (typeof o.locale !== "string") throw new Error("Il faut --locale <code> (en, de, es…).");
    return appel(`/projects/${arg(0)}/locales/amorcer`, {
      method: "POST",
      body: { locale: o.locale },
    });
  },

  /** Retire une langue de tout l'album : ses lignes, planche par planche. La source reste. */
  "drop-locale": () => {
    if (typeof o.locale !== "string") throw new Error("Il faut --locale <code>.");
    return appel(`/projects/${arg(0)}/locales/${encodeURIComponent(o.locale)}`, {
      method: "DELETE",
    });
  },

  /**
   * Les répliques telles que le script les porte, case par case.
   *
   * C'est l'atelier qui les extrait, avec le code qui sert à dériver le
   * lettrage : la convention d'écriture n'a qu'une seule implémentation, et
   * ni le linter ni les juges ne la réécrivent dans leur coin.
   *
   *   repliques <projet> [--scene <id>] [--planche <id>] [--scripts]
   *
   * `--scripts` ajoute le découpage (en-tête, ambiance, script des cases). Il
   * pèse : ne le demander que pour le contrôle mécanique, qui doit lire les
   * descriptions.
   */
  repliques: () => {
    const q = new URLSearchParams();
    if (typeof o.scene === "string") q.set("scene", o.scene);
    if (typeof o.planche === "string") q.set("planche", o.planche);
    if (o.scripts) q.set("scripts", "1");
    const qs = q.toString();
    return appel(`/projects/${arg(0)}/repliques${qs ? `?${qs}` : ""}`);
  },

  "create-planche": () =>
    appel(`/projects/${arg(0)}/planches`, {
      method: "POST",
      body: {
        title: typeof o.title === "string" ? o.title : "",
        kind:
          typeof o.kind === "string"
            ? o.kind
            : o.separator
              ? "separator"
              : "planche",
        ...(typeof o.after === "string" ? { afterId: o.after } : {}),
      },
    }),

  /** Retirer une planche de l'album (elle emporte son lettrage). */
  "drop-planche": () => appel(`/planches/${arg(0)}`, { method: "DELETE" }),

  /**
   * La planche lettrée, en image, fabriquée par l'atelier.
   *
   * C'est la seule façon de VOIR ce qu'on vient de composer sans navigateur.
   * Le juge du placement s'en sert : on ne juge pas des coordonnées, on juge
   * ce qu'on voit.
   *
   *   rendu <plancheId> --out <fichier.png> [--largeur 1536] [--locale en]
   *                     [--sans-texte] [--calque]
   *
   * Le corps est une image : cette commande sort du chemin JSON du CLI et
   * écrit les octets elle-même. Les avertissements du serveur (une police
   * absente, un lettrage non validé) voyagent en en-tête et sont remontés
   * ici : un rendu approximatif qui ne s'annonce pas est pire qu'un échec.
   */
  /**
   * Télécharge une image que l'atelier a désignée (une adresse signée de son
   * stockage), pour qu'un juge la regarde en local. À la place de curl : rien
   * d'autre que du https vers le stockage R2 ou l'atelier lui-même, pas de
   * redirection, 50 Mo au plus, et seulement une vraie image (PNG, JPEG,
   * WebP, lue dans ses premiers octets).
   */
  async telecharger() {
    if (!o.out) throw new Error("Il faut --out <fichier>.");
    let u;
    try {
      u = new URL(String(arg(0)));
    } catch {
      throw new Error("Adresse illisible.");
    }
    const { url: atelier } = lireAcces();
    const hoteAtelier = new URL(atelier).hostname;
    const permis = u.hostname.endsWith(".r2.cloudflarestorage.com") || u.hostname === hoteAtelier;
    if (u.protocol !== "https:" || !permis || u.username || u.password) {
      throw new Error(`Refusé : ${u.hostname} n'est ni le stockage de l'atelier ni l'atelier (seules ces adresses, en https, se téléchargent).`);
    }
    const r = await fetch(u.href, { redirect: "error" });
    if (!r.ok) throw new Error(`HTTP ${r.status} : l'adresse a peut-être expiré, redemande-la à l'atelier.`);
    const taille = Number(r.headers.get("content-length") ?? 0);
    if (taille > 50_000_000) throw new Error("Refusé : plus de 50 Mo.");
    const octets = Buffer.from(await r.arrayBuffer());
    if (octets.length > 50_000_000) throw new Error("Refusé : plus de 50 Mo.");
    const { type } = typeImage(octets);
    writeFileSync(deposable(o.out), octets);
    return { ok: true, out: o.out, type, octets: octets.length };
  },

  async rendu() {
    if (!o.out) throw new Error("Il faut --out <fichier.png>.");
    const { url, token, autreHote } = lireAcces();
    const base = adresseAtelier(url, autreHote === true);
    const q = new URLSearchParams();
    if (o.largeur) q.set("largeur", String(o.largeur));
    if (typeof o.locale === "string") q.set("locale", o.locale);
    // Une traduction pas encore validée : la voir quand même, pour la relire.
    if (o.brouillon) q.set("brouillon", "1");
    if (o["sans-texte"]) q.set("texte", "0");
    if (o.calque) q.set("calque", "1");
    if (o.repere) q.set("repere", "1");
    const qs = q.toString();

    const r = await fetch(
      `${base}/api/v1/planches/${arg(0)}/rendu${qs ? `?${qs}` : ""}`,
      { headers: { authorization: `Bearer ${token}` } },
    );
    if (!r.ok) {
      const t = await r.text();
      let m = `HTTP ${r.status}`;
      try {
        m = JSON.parse(t)?.error?.message ?? JSON.parse(t)?.error ?? m;
      } catch {
        /* le corps n'est pas du JSON : on garde le code */
      }
      throw new Error(typeof m === "string" ? m : JSON.stringify(m));
    }

    const octets = Buffer.from(await r.arrayBuffer());
    writeFileSync(o.out, octets);
    // Un en-tête ne porte pas d'accents : l'atelier les encode, on les rend
    // lisibles (c'est sur ces phrases qu'une skill décide quoi faire).
    const lisible = (s) => {
      try {
        return decodeURIComponent(s);
      } catch {
        return s;
      }
    };
    const avertissements = r.headers.get("x-avertissements");
    return {
      ok: true,
      fichier: o.out,
      octets: octets.length,
      dimensions: r.headers.get("x-dimensions"),
      ...(avertissements
        ? { avertissements: lisible(avertissements).split(" | ") }
        : {}),
    };
  },

  /**
   * Écrit une planche depuis un fichier JSON (titre, script, casting).
   *
   * Par fichier et non par argument : un découpage contient des retours à la
   * ligne, des guillemets et des accents, que la ligne de commande abîme.
   */
  write() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/planches/${arg(0)}`, {
      method: "PATCH",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  /**
   * La couverture devient une couverture à plat : la quatrième, le dos et la
   * première d'un seul tenant, pour un album cartonné. L'atelier recale tout
   * d'un bloc (cases, images, lettrage). Refusé si l'album a une quatrième à
   * part : la couverture à plat la porte.
   */
  "a-plat": () => appel(`/planches/${arg(0)}/a-plat`, { method: "POST", body: {} }),

  /**
   * La largeur du dos d'une couverture à plat, en millimètres (3 à 80, au
   * demi-millimètre). Le gabarit, le lettrage et les retours suivent.
   */
  async dos() {
    const mm = Number(o.mm);
    if (!Number.isFinite(mm)) throw new Error("Il faut --mm <largeur du dos en millimètres>.");
    const { planche } = await appel(`/planches/${arg(0)}`);
    const modules = planche?.scriptModules;
    if (!modules?.aPlat) {
      throw new Error("Cette planche n'est pas une couverture à plat : `a-plat` d'abord.");
    }
    return appel(`/planches/${arg(0)}`, {
      method: "PATCH",
      body: { scriptModules: { ...modules, aPlat: { dosMm: mm } } },
    });
  },

  async generate() {
    const mode = typeof o.mode === "string" ? o.mode : "planche";
    // Le mode page n'existe plus : on passe des cases à la planche.
    if (mode !== "planche" && mode !== "case") {
      throw new Error(
        "Le mode page n'existe plus : génère case par case (--mode case --case ID), puis la planche entière, qui part de ses cases.",
      );
    }
    if (mode === "case" && typeof o.case !== "string") {
      throw new Error("Il faut --case <id de la case> en mode case.");
    }
    /**
     * Pas de génération sur un gabarit vide.
     *
     * Un script refusé à l'écriture laisse la planche sans cases ; une
     * génération lancée juste derrière partait quand même, sur le prompt de
     * planche nu, et se payait pour une image hors sujet. Vécu le 2026-11-09.
     *
     * Une couverture ou une quatrième, elle, se génère sans cases : c'est sa
     * règle (une image pleine page, décrite par `description`). La garde ne
     * vaut donc que pour une planche du récit.
     */
    const { planche } = await appel(`/planches/${arg(0)}`);
    const cases = planche?.scriptModules?.cases ?? [];
    const pleinePage = planche?.kind === "couverture" || planche?.kind === "quatrieme";
    if (cases.length === 0 && pleinePage && mode === "planche") {
      const decrite = (planche?.scriptModules?.description ?? "").trim() !== "";
      if (!decrite) {
        throw new Error(
          "Cette couverture n'a ni cases ni description : écris ce que montre la page (write --file, champ description) avant de générer. Rien n'a été dépensé.",
        );
      }
    } else if (cases.length === 0) {
      throw new Error(
        "Cette planche n'a pas encore de cases : écris son gabarit (write --file) avant de générer. Rien n'a été dépensé.",
      );
    }
    if (mode === "case" && !cases.some((c) => c.id === o.case)) {
      throw new Error(`Case introuvable sur cette planche : ${o.case}.`);
    }
    const lancement = await appel(`/planches/${arg(0)}/generations`, {
      method: "POST",
      body: {
        n: o.n ? Number(o.n) : 1,
        quality: typeof o.quality === "string" ? o.quality : "medium",
        mode,
        // Le texte ne se dessine jamais dans l'image : l'atelier l'impose
        // lui-même depuis le 2026-10-16 (le lettrage pose les bulles), et
        // l'ancienne option --dialogue-mode n'avait plus aucun effet.
        dialogueMode: "overlay",
        ...(typeof o.case === "string" ? { caseId: o.case } : {}),
        ...(mode === "planche" && typeof o.gabarit === "string"
          ? { gabarit: o.gabarit }
          : {}),
        ...(typeof o.extra === "string" ? { extraPrompt: o.extra } : {}),
        ...(typeof o.model === "string" ? { model: o.model } : {}),
        ...(typeof o.size === "string" ? { size: o.size } : {}),
        ...(typeof o.base === "string"
          ? { baseOutputIds: o.base.split(",") }
          : {}),
      },
    });
    if (!o.wait) return lancement;
    const fin = await attendre(lancement.generationId);
    return { ...lancement, ...fin };
  },

  generation: () => appel(`/generations/${arg(0)}`),

  /**
   * Retouche locale d'une variante : la case (ou le rectangle) est repeinte
   * selon la consigne, le reste de l'image est gardé par un masque. Une
   * variante de plus revient dans la planche ; l'originale reste intacte.
   */
  async retouch() {
    if (typeof o.consigne !== "string" || !o.consigne.trim()) {
      throw new Error('Il faut --consigne "ce qu\'il faut changer dans la zone".');
    }
    const rect =
      typeof o.rect === "string"
        ? (() => {
            const [x, y, w, h] = o.rect.split(",").map(Number);
            return { x, y, w, h };
          })()
        : undefined;
    const lancement = await appel(`/outputs/${arg(0)}/retouch`, {
      method: "POST",
      body: {
        consigne: o.consigne,
        ...(typeof o.case === "string" ? { caseId: o.case } : {}),
        ...(rect ? { rect } : {}),
        quality: typeof o.quality === "string" ? o.quality : "medium",
      },
    });
    if (!o.wait) return lancement;
    const fin = await attendre(lancement.generationId);
    return { ...lancement, ...fin };
  },

  // Valider ne bascule plus : relancer `validate` laisse la variante validée.
  // Retirer une validation, c'est `unvalidate`.
  validate: () =>
    appel(`/outputs/${arg(0)}/validate`, {
      method: "POST",
      body: { valider: true, ...(typeof o.case === "string" ? { caseId: o.case } : {}) },
    }),

  unvalidate: () =>
    appel(`/outputs/${arg(0)}/validate`, {
      method: "POST",
      body: { valider: false, ...(typeof o.case === "string" ? { caseId: o.case } : {}) },
    }),

  upscale: () =>
    appel(`/outputs/${arg(0)}/upscale`, {
      method: "POST",
      body: { scale: o.scale ? Number(o.scale) : 2 },
    }),

  /**
   * Le lettrage naît du script, UNE fois. Ensuite, c'est lui qui fait foi :
   * une réplique se corrige dans le lettrage (le dialogue de la scène sur la
   * Toile, ou `set-lettrage --text-file`). L'atelier refuse de re-dériver un
   * lettrage retouché depuis, sauf `--rederiver` (les corrections sont alors
   * perdues, les bulles gardent leur place).
   */
  "derive-lettrage": () =>
    appel(`/planches/${arg(0)}/lettrage/derive`, {
      method: "POST",
      body: {
        match: o.positional ? "positional" : "similarity",
        remplacer: Boolean(o.remplacer),
        rederiver: Boolean(o.rederiver),
      },
    }),

  /**
   * Pose un QR code sur une planche, comme le bouton de l'atelier : vers la
   * fiche d'une source (adresse absolue de la page publique) ou vers une
   * adresse donnée, au côté retenu par le projet, et, avec --info, l'icône
   * « i » à côté. Une page verrouillée refuse.
   */
  qr() {
    if (typeof o.source !== "string" && typeof o.url !== "string") {
      throw new Error("Il faut --source <id d'une source> ou --url <adresse>.");
    }
    return appel(`/planches/${arg(0)}/lettrage/qr`, {
      method: "POST",
      body: {
        ...(typeof o.source === "string" ? { sourceId: o.source } : {}),
        ...(typeof o.url === "string" ? { url: o.url } : {}),
        ...(o.x !== undefined ? { x: Number(o.x) } : {}),
        ...(o.y !== undefined ? { y: Number(o.y) } : {}),
        ...(o.px !== undefined ? { px: Number(o.px) } : {}),
        ...(typeof o.style === "string" ? { style: o.style } : {}),
        ...(o.info ? { info: true } : {}),
        ...(typeof o.locale === "string" ? { locale: o.locale } : {}),
      },
    });
  },

  /**
   * La police du lettrage : un réglage de l'album (plus de l'univers depuis le
   * 10/10/2026). Changer de police re-mesure toutes les bulles : l'atelier
   * marque « à revoir » celles qui changent de forme.
   */
  police() {
    if (typeof o.set !== "string") return appel(`/projects/${arg(0)}/police`);
    return appel(`/projects/${arg(0)}/police`, {
      method: "POST",
      body: { police: o.set, essai: Boolean(o.essai) },
    });
  },

  /**
   * Les numéros de page de l'album : un réglage d'album, calculé à chaque
   * rendu d'après la place des planches. Sans option : les lire.
   */
  folios() {
    const changements = {
      ...(o.actif ? { actif: true } : {}),
      ...(o.off ? { actif: false } : {}),
      ...(typeof o.style === "string" ? { style: o.style } : {}),
      ...(typeof o.position === "string" ? { position: o.position } : {}),
      ...(typeof o.taille === "string" ? { taille: o.taille } : {}),
      ...(typeof o.couleur === "string" ? { couleur: o.couleur } : {}),
      ...(typeof o.police === "string" ? { police: o.police } : {}),
      ...(o.depart !== undefined ? { depart: Number(o.depart) } : {}),
      ...(typeof o.masquer === "string"
        ? { masquees: o.masquer.split(",").filter(Boolean) }
        : {}),
      ...(o.lecture ? { enLecture: true } : {}),
      ...(o["sans-lecture"] ? { enLecture: false } : {}),
    };
    if (Object.keys(changements).length === 0) return appel(`/projects/${arg(0)}/folios`);
    return appel(`/projects/${arg(0)}/folios`, { method: "PUT", body: changements });
  },

  // ── Le scénario : le fil du récit et ses blocs ─────────────────────────

  nodes: () =>
    appel(`/projects/${arg(0)}/nodes${o.ecartes ? "?ecartes=1" : ""}`),
  node: () => appel(`/nodes/${arg(0)}`),

  "new-node"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/projects/${arg(0)}/nodes`, {
      method: "POST",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  /**
   * Pose un lot de scènes, de chapitres et de rappels d'un coup, dans le fil
   * du récit. Une scène prend son rang dans le récit ; un bloc libre du lot
   * (une note, une question) part sur l'établi, où l'atelier le place. On ne
   * donne jamais de positions. Pour poser des idées ou des alternatives,
   * `etabli-add` est la commande faite pour ça.
   */
  async scenario() {
    // Sans lot, c'est une lecture : le récit tel qu'il est, comme
    // `nodes`. Poser exige un fichier.
    if (!o.file) {
      return appel(`/projects/${arg(0)}/nodes${o.ecartes ? "?ecartes=1" : ""}`);
    }
    // Le lot part tel quel : c'est l'atelier qui place (le fil range les
    // scènes à leur rang, l'établi pose les blocs libres sous les cartes).
    const lot = JSON.parse(readFileSync(deposable(o.file), "utf8"));
    return appel(`/projects/${arg(0)}/scenario`, { method: "POST", body: lot });
  },

  "write-node"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/nodes/${arg(0)}`, {
      method: "PATCH",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  "set-status": () =>
    appel(`/nodes/${arg(0)}/status`, {
      method: "POST",
      body: {
        status: typeof o.status === "string" ? o.status : "valide",
        ...(typeof o.raison === "string" ? { raison: o.raison } : {}),
      },
    }),

  promote: () =>
    appel(`/nodes/${arg(0)}/promote`, {
      method: "POST",
      body: { type: o.acte ? "acte" : "scene" },
    }),

  "drop-node": () => appel(`/nodes/${arg(0)}`, { method: "DELETE" }),

  /**
   * Dépose un fichier sur un bloc image, en trois temps comme pour une entrée
   * de la bibliothèque : demander l'adresse, pousser le fichier vers le
   * stockage, inscrire la clé dans la méta du bloc. La carte montre l'image au
   * rafraîchissement suivant.
   */
  async "node-image"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'une image>.");
    const octets = readFileSync(deposable(o.file));
    const { type, ext } = typeImage(octets);
    const { key, uploadUrl } = await appel(`/nodes/${arg(0)}/image`, {
      method: "POST",
      body: { contentType: type, ext },
    });
    const envoi = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "content-type": type },
      body: octets,
    });
    if (!envoi.ok) throw new Error(`Dépôt refusé (${envoi.status}).`);
    return appel(`/nodes/${arg(0)}`, {
      method: "PATCH",
      body: { meta: { imageKey: key } },
    });
  },

  "reorder-scenes"() {
    if (!o.file) throw new Error("Il faut --file <JSON : { orderedIds: [] }>.");
    return appel(`/projects/${arg(0)}/nodes/reorder`, {
      method: "POST",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  edges: () => appel(`/projects/${arg(0)}/edges`),

  "new-edge": () =>
    appel(`/projects/${o.projet ?? "_"}/edges`, {
      method: "POST",
      body: {
        from: o.from,
        to: o.to,
        type: typeof o.type === "string" ? o.type : "libre",
        label: typeof o.label === "string" ? o.label : "",
      },
    }),

  "drop-edge": () => appel(`/edges/${arg(0)}`, { method: "DELETE" }),

  docs: () =>
    appel(
      `/projects/${arg(0)}/docs${typeof o.kind === "string" ? `?kind=${o.kind}` : ""}`,
    ),
  doc: () => appel(`/docs/${arg(0)}`),

  /**
   * Un texte du projet. Soit un JSON complet (`--file`), soit un Markdown
   * (`--body-file`) avec son genre et son titre en options : une bible
   * s'écrit en Markdown, pas en JSON échappé.
   */
  "new-doc"() {
    if (o.file) {
      return appel(`/projects/${arg(0)}/docs`, {
        method: "POST",
        body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
      });
    }
    if (typeof o["body-file"] !== "string" || typeof o.kind !== "string") {
      throw new Error("Il faut --file <JSON>, ou --kind <genre> --body-file <texte.md> [--title T].");
    }
    return appel(`/projects/${arg(0)}/docs`, {
      method: "POST",
      body: {
        kind: o.kind,
        title: typeof o.title === "string" ? o.title : "",
        body: lireTexte(o["body-file"]),
      },
    });
  },

  "write-doc"() {
    if (o.file) {
      return appel(`/docs/${arg(0)}`, {
        method: "PATCH",
        body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
      });
    }
    if (typeof o["body-file"] !== "string" && typeof o.title !== "string") {
      throw new Error("Il faut --file <JSON>, ou --body-file <texte.md> et/ou --title T.");
    }
    return appel(`/docs/${arg(0)}`, {
      method: "PATCH",
      body: {
        ...(typeof o["body-file"] === "string"
          ? { body: lireTexte(o["body-file"]) }
          : {}),
        ...(typeof o.title === "string" ? { title: o.title } : {}),
      },
    });
  },

  journal: () =>
    appel(
      `/projects/${arg(0)}/journal${o.limite ? `?limite=${o.limite}` : ""}`,
    ),

  "journal-add"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/projects/${arg(0)}/journal`, {
      method: "POST",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  version: () => appel(`/projects/${arg(0)}/version`),
  changes: () =>
    appel(`/projects/${arg(0)}/changes?since=${o.since ?? 0}`),

  // ── Le laboratoire ──────────────────────────────────────────────────────

  /**
   * Lance un essai : une image qui n'appartient à aucune planche.
   *
   * Le prompt vient d'un FICHIER : un cadre de direction artistique fait des
   * paragraphes, avec des accents et des retours à la ligne que la ligne de
   * commande abîme.
   */
  async essai() {
    const prompt = texteDe("prompt", "prompt-file");
    if (!prompt?.trim()) {
      throw new Error(`Il faut --prompt-file <chemin d'un texte> (ou --prompt "..." pour un prompt court).`);
    }
    const lancement = await appel(`/projects/${arg(0)}/essais`, {
      method: "POST",
      body: {
        kind: typeof o.kind === "string" ? o.kind : "libre",
        label: typeof o.label === "string" ? o.label : "",
        prompt,
        n: o.n ? Number(o.n) : 1,
        quality: typeof o.quality === "string" ? o.quality : "low",
        ...(typeof o.size === "string" ? { size: o.size } : {}),
        ...(typeof o.refs === "string"
          ? { universeImageIds: o.refs.split(",") }
          : {}),
        ...(typeof o.essais === "string"
          ? { essaiImageIds: o.essais.split(",") }
          : {}),
        ...(typeof o.entree === "string" ? { entryId: o.entree } : {}),
        ...(typeof o.geste === "string" ? { geste: o.geste } : {}),
      },
    });
    if (!o.wait) return lancement;
    return { ...lancement, ...(await attendreEssai(lancement.essaiId)) };
  },

  essais: () =>
    appel(
      `/projects/${arg(0)}/essais${typeof o.kind === "string" ? `?kind=${o.kind}` : ""}`,
    ),
  "essai-detail": () => appel(`/essais/${arg(0)}`),

  keep: () =>
    appel(`/essai-images/${arg(0)}/keep`, {
      method: "POST",
      body: { kept: !o.off },
    }),

  "promote-image": () =>
    appel(`/essai-images/${arg(0)}/promote`, {
      method: "POST",
      body:
        typeof o.style === "string"
          ? // Hérité : crée une direction artistique de plus. Préférer --entry.
            { styleEntry: { name: o.style } }
          : {
              entryId: o.entry,
              ...(o.role === "reference" || o.role === "planche" ? { role: o.role } : {}),
              ...(o.etoile ? { etoile: true } : {}),
            },
    }),

  "drop-essai": () => appel(`/essais/${arg(0)}`, { method: "DELETE" }),
  "drop-essai-image": () => appel(`/essai-images/${arg(0)}`, { method: "DELETE" }),

  // ── L'atelier de création ───────────────────────────────────────────────
  "prompt-element": () =>
    appel(
      `/projects/${arg(0)}/universe/entries/${arg(1)}/prompt${
        typeof o.geste === "string" ? `?geste=${o.geste}` : ""
      }`,
    ),
  candidates: () => appel(`/projects/${arg(0)}/universe/entries/${arg(1)}/candidates`),
  verdict() {
    const texte = texteDe("texte", "texte-file");
    if (texte === undefined) throw new Error(`Il faut --texte "..." (ou --texte-file).`);
    return appel(`/essais/${arg(0)}`, {
      method: "PATCH",
      body: { verdict: texte.trim() || null },
    });
  },
  ecarter: () =>
    appel(`/essai-images/${arg(0)}/ecarter`, {
      method: "POST",
      body: { ecartee: !o.reprendre },
    }),

  // ── L'établi (le bac à sable du projet) ─────────────────────────────────
  etabli: () => {
    const q = new URLSearchParams();
    if (o.ranges) q.set("ranges", "1");
    if (o.ecartees) q.set("ecartees", "1");
    const s2 = q.toString();
    return appel(`/projects/${arg(0)}/etabli${s2 ? `?${s2}` : ""}`);
  },

  "etabli-add"() {
    const cartes = o.file
      ? JSON.parse(readFileSync(deposable(o.file), "utf8")).cartes
      : [
          {
            texte: texteDe("texte", "texte-file"),
            ...(typeof o.genre === "string" ? { genre: o.genre } : {}),
            ...(typeof o.groupe === "string" ? { groupe: o.groupe } : {}),
          },
        ];
    if (!Array.isArray(cartes) || cartes.some((c) => !c?.texte)) {
      throw new Error('Il faut --texte "..." (ou --texte-file F), ou --file avec { cartes: [{ texte }] }.');
    }
    return appel(`/projects/${arg(0)}/etabli`, { method: "POST", body: { cartes } });
  },

  "etabli-set": () =>
    appel(`/etabli/${arg(0)}`, {
      method: "PATCH",
      body: {
        ...(texteDe("texte", "texte-file") !== undefined ? { texte: texteDe("texte", "texte-file") } : {}),
        ...(typeof o.genre === "string" ? { genre: o.genre } : {}),
        ...(typeof o.statut === "string" ? { statut: o.statut } : {}),
      },
    }),

  "etabli-ranger"() {
    if (typeof o.ids !== "string") throw new Error("Il faut --ids <carte,carte> (un groupe suffit : il fait une scène).");
    const ids = o.ids.split(",").map((x) => x.trim()).filter(Boolean);
    const ou =
      typeof o.scene === "string"
        ? { sceneId: o.scene }
        : typeof o.apres === "string"
          ? { apres: o.apres }
          : o.debut
            ? { debut: true }
            : o.fin
              ? { fin: true }
              : null;
    if (!ou) throw new Error("Où ranger ? --scene <id> (la compléter), --apres <id>, --debut ou --fin (une scène neuve).");
    return appel(`/projects/${arg(0)}/etabli/ranger`, {
      method: "POST",
      body: { ids, ...ou, ...(typeof o.titre === "string" ? { titre: o.titre } : {}) },
    });
  },

  "etabli-image": () => {
    if (typeof o["essai-image"] !== "string") throw new Error("Il faut --essai-image <id d'une image d'essai>.");
    return appel(`/projects/${arg(0)}/etabli/images`, {
      method: "POST",
      body: { essaiImageId: o["essai-image"], ...(typeof o.texte === "string" ? { texte: o.texte } : {}) },
    });
  },

  "drop-etabli": () => appel(`/etabli/${arg(0)}`, { method: "DELETE" }),

  "set-project"() {
    const n = o["planches-visees"];
    if (n === undefined) throw new Error("Il faut --planches-visees N (ou --planches-visees aucun).");
    return appel(`/projects/${arg(0)}`, {
      method: "PATCH",
      body: { planchesVisees: n === "aucun" ? null : Number(n) },
    });
  },

  // ── Les univers ────────────────────────────────────────────────────────
  univers: () => appel("/universes"),

  /** Le prompt d'univers : ce qui part avec chaque génération. `--file` l'écrit. */
  "universe-prompt"() {
    if (!o.file) return appel(`/projects/${arg(0)}/universe/prompt`);
    return appel(`/projects/${arg(0)}/universe/prompt`, {
      method: "PUT",
      body: { prompt: lireTexte(o.file) },
    });
  },

  derive: () =>
    o.inventaire
      ? appel(`/universes/${arg(0)}/derive`)
      : appel(`/universes/${arg(0)}/derive`, { method: "POST", body: {} }),

  async copie() {
    if (!o.attendre) return appel(`/universes/${arg(0)}/copie`);
    let etat = (await appel(`/universes/${arg(0)}/copie`)).copie;
    for (let i = 0; i < 400 && etat?.etat === "en-cours"; i++) {
      etat = (await appel(`/universes/${arg(0)}/copie`, { method: "POST", body: {} })).copie;
    }
    return { copie: etat };
  },

  // ── Écrire dans la bibliothèque ─────────────────────────────────────────

  "new-entry": () =>
    appel(`/projects/${arg(0)}/universe/entries`, {
      method: "POST",
      body: {
        kind: typeof o.kind === "string" ? o.kind : "character",
        name: o.name,
        ...(texteDe("snippet", "snippet-file") !== undefined
          ? { promptSnippet: texteDe("snippet", "snippet-file") }
          : {}),
        ...(typeof o.parent === "string" ? { parentId: o.parent } : {}),
        ...(typeof o.color === "string" ? { bubbleColor: o.color } : {}),
        ...(texteDe("fiche", "fiche-file") !== undefined ? { fiche: texteDe("fiche", "fiche-file") } : {}),
        ...(o.proposition ? { statut: "propose" } : {}),
      },
    }),

  entry: () => appel(`/projects/${arg(0)}/universe/entries/${arg(1)}`),

  "set-entry"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/projects/${arg(0)}/universe/entries/${arg(1)}`, {
      method: "PATCH",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  "drop-entry": () =>
    appel(`/projects/${arg(0)}/universe/entries/${arg(1)}`, {
      method: "DELETE",
    }),

  /**
   * Dépose une image sur une entrée, en trois temps : demander l'adresse,
   * pousser le fichier vers le stockage, inscrire la clé. L'application ne
   * voit jamais passer les octets.
   */
  async "entry-image"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'une image>.");
    const octets = readFileSync(deposable(o.file));
    const { type, ext } = typeImage(octets, ["png", "jpeg"]);
    const { key, uploadUrl } = await appel(
      `/projects/${arg(0)}/universe/entries/${arg(1)}/upload`,
      { method: "POST", body: { contentType: type, ext } },
    );
    const envoi = await fetch(uploadUrl, {
      method: "PUT",
      headers: { "content-type": type },
      body: octets,
    });
    if (!envoi.ok) throw new Error(`Dépôt refusé (${envoi.status}).`);
    return appel(`/projects/${arg(0)}/universe/entries/${arg(1)}/images`, {
      method: "POST",
      body: { key },
    });
  },

  star: () =>
    appel(`/projects/${arg(0)}/universe/images/${arg(1)}/default`, {
      method: "POST",
      // --on / --off : l'état voulu ; sans eux, une bascule.
      ...(o.on ? { body: { etoile: true } } : o.off ? { body: { etoile: false } } : {}),
    }),

  "image-role": () => {
    const role = o.role === "aucun" ? null : o.role;
    if (role !== null && role !== "reference" && role !== "planche") {
      throw new Error("--role reference, planche ou aucun.");
    }
    return appel(`/projects/${arg(0)}/universe/images/${arg(1)}/role`, {
      method: "POST",
      body: { role },
    });
  },

  "drop-image": () =>
    appel(`/projects/${arg(0)}/universe/images/${arg(1)}`, {
      method: "DELETE",
    }),

  /**
   * Écrit le lettrage d'une planche.
   *
   * `--file` porte les bulles complètes (c'est par là qu'on pose un QR ou
   * qu'on écrit une traduction), `--text-file` le seul texte source.
   * `--locale` écrit dans une langue au lieu de celle du script.
   */
  "set-lettrage": () =>
    appel(`/planches/${arg(0)}/lettrage`, {
      method: "PUT",
      body: {
        ...(o["text-file"]
          ? { text: lireTexte(o["text-file"]) }
          : {}),
        ...(o.file ? JSON.parse(readFileSync(deposable(o.file), "utf8")) : {}),
        ...(typeof o.locale === "string" ? { locale: o.locale } : {}),
        ...(o.valider ? { validated: true } : {}),
        ...(o.devalider ? { validated: false } : {}),
      },
    }),

  /** Les liens de lecture de l'album. */
  shares: () => appel(`/projects/${arg(0)}/shares`),

  /**
   * Les retours des relecteurs sur les planches, posés depuis un lien de
   * lecture ou dans l'atelier : ceux qui ne sont pas encore traités, chacun
   * avec sa planche, son texte, son auteur et la version qu'on lisait.
   * `--tous` rend aussi les traités. Lecture seule : un retour se traite
   * dans l'atelier.
   */
  retours: () => appel(`/projects/${arg(0)}/retours${o.tous ? "?tous=1" : ""}`),

  /** La langue qu'un lien de partage sert. Sans `--locale` : celle du script. */
  "share-locale": () =>
    appel(`/shares/${arg(0)}/locale`, {
      method: "PUT",
      body: { locale: typeof o.locale === "string" ? o.locale : null },
    }),

  /** Les versions figées de l'album : V1, V2... chacune immuable. */
  versions: () => appel(`/projects/${arg(0)}/versions`),

  /**
   * Fige l'album tel qu'il est : ses images validées et son lettrage, pour
   * toujours. Une coquille à corriger, c'est une version de plus.
   */
  "new-version"() {
    const note = texteDe("note", "note-file");
    return appel(`/projects/${arg(0)}/versions`, {
      method: "POST",
      body: {
        ...(typeof o.label === "string" ? { label: o.label } : {}),
        ...(note !== undefined ? { note } : {}),
      },
    });
  },

  /** Ce qu'un lien donne à lire : une version figée, ou l'état en cours. */
  "share-version"() {
    if (typeof o.version !== "string" && !o["en-cours"]) {
      throw new Error("Il faut --version <id d'une version> ou --en-cours.");
    }
    return appel(`/shares/${arg(0)}/version`, {
      method: "PUT",
      body: { versionId: typeof o.version === "string" ? o.version : null },
    });
  },

  // ── Les sources : ce à quoi les affirmations de l'album renvoient ───────

  sources: () => appel(`/projects/${arg(0)}/sources`),

  "source": () => appel(`/sources/${arg(0)}`),

  "new-source"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/projects/${arg(0)}/sources`, {
      method: "POST",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  "write-source"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un JSON>.");
    return appel(`/sources/${arg(0)}`, {
      method: "PATCH",
      body: JSON.parse(readFileSync(deposable(o.file), "utf8")),
    });
  },

  "drop-source": () => appel(`/sources/${arg(0)}`, { method: "DELETE" }),

  // Ouvrir la page publique avant le tirage : un QR imprimé qui pointe une
  // page fermée ne se rattrape pas.
  "sources-public": () =>
    o.etat
      ? appel(`/projects/${arg(0)}/sources-public`)
      : appel(`/projects/${arg(0)}/sources-public`, {
          method: "PUT",
          body: { ouvert: !o.off },
        }),
  // ── L'ancien cadre de génération (hérité : la DA n'y vit plus) ──────────

  "get-template": () => appel(`/projects/${arg(0)}/prompt-template`),

  "set-template"() {
    if (!o.file) throw new Error("Il faut --file <chemin d'un fichier texte>.");
    return appel(`/projects/${arg(0)}/prompt-template`, {
      method: "PUT",
      body: {
        content: readFileSync(deposable(o.file), "utf8"),
        ...(typeof o["double-page"] === "string"
          ? { doublePage: o["double-page"] }
          : {}),
        ...(typeof o.label === "string" ? { label: o.label } : {}),
      },
    });
  },
  // ── Les travaux longs (agrandissement, exports) ─────────────────────────

  jobs: () => appel(`/projects/${arg(0)}/jobs`),
  job: () => appel(`/jobs/${arg(0)}`),
  "job-continue": () => appel(`/jobs/${arg(0)}/continue`, { method: "POST" }),
  "job-cancel": () => appel(`/jobs/${arg(0)}`, { method: "DELETE" }),

  /**
   * Agrandir les planches validées, pour le tirage.
   *
   * En DEUX temps par défaut : sans --yes, la commande chiffre ce que cela
   * coûterait et ne lance rien. Des crédits Topaz ne se dépensent pas par
   * surprise.
   *
   * `--dpi 300` est le geste du master : chaque page amenée JUSTE à 300 dpi
   * à son format (`--rognage`, A4 par défaut), jamais au-delà, toujours
   * depuis l'original. Sans lui, un facteur fixe (×2 ou ×4).
   */
  async "upscale-batch"() {
    const body = {
      kind: "upscale-batch",
      params: {
        model: typeof o.model === "string" ? o.model : "High Fidelity V2",
        scale: o.scale ? Number(o.scale) : 2,
        ...(o.dpi !== undefined ? { dpiCible: Number(o.dpi) } : {}),
        ...rognageDe(),
        ...(o.force ? { force: true } : {}),
        ...(typeof o.planches === "string"
          ? { plancheIds: o.planches.split(",") }
          : {}),
        ...(typeof o.pages === "string" ? { pages: o.pages } : {}),
      },
      confirmer: Boolean(o.yes),
    };
    const lancement = await appel(`/projects/${arg(0)}/jobs`, {
      method: "POST",
      body,
    });
    if (!o.wait || !lancement.jobId) return lancement;
    return { ...lancement, ...(await attendreJob(lancement.jobId)) };
  },
  /**
   * Sortir l'album de l'atelier.
   *
   * Cinq sorties : les planches lettrées, les planches nues, les calques de
   * texte (PNG transparent et SVG vectoriel), le PDF de lecture, et le master
   * de tirage avec sa page de titre et ses mentions.
   */
  /**
   * Le fond perdu génératif (Bria) : de la matière AJOUTÉE autour de chaque
   * page, au-delà de la coupe, fabriquée une fois par page et gardée (jamais
   * repayée). Payant, à la page : sans --yes, chiffre et ne lance rien. Il
   * faut la clé Bria dans Mon compte ; sans elle, le master prolonge en
   * miroir, gratuitement.
   */
  async "fond-perdu"() {
    const lancement = await appel(`/projects/${arg(0)}/jobs`, {
      method: "POST",
      body: {
        kind: "fond-perdu-batch",
        params: {
          ...rognageDe(),
          ...(o["fond-perdu"] !== undefined ? { fondPerduMm: Number(o["fond-perdu"]) } : {}),
          ...(o.rembord !== undefined ? { rembordMm: Number(o.rembord) } : {}),
          ...(typeof o.planches === "string"
            ? { plancheIds: o.planches.split(",") }
            : {}),
          ...(typeof o.pages === "string" ? { pages: o.pages } : {}),
        },
        confirmer: Boolean(o.yes),
      },
    });
    if (!o.wait || !lancement.jobId) return lancement;
    return { ...lancement, ...(await attendreJob(lancement.jobId)) };
  },

  /**
   * Le contrôle avant tirage : ce que le master contiendra, ce qui cloche,
   * et le devis des deux étapes payantes (l'agrandissement à 300 dpi, le fond
   * perdu génératif).
   */
  preflight: () => {
    const q = new URLSearchParams();
    if (typeof o.rognage === "string") q.set("rognage", o.rognage);
    if (typeof o.locale === "string") q.set("locale", o.locale);
    if (o["fond-perdu"] !== undefined) q.set("fondPerdu", String(o["fond-perdu"]));
    if (o.rembord !== undefined) q.set("rembord", String(o.rembord));
    const qs = q.toString();
    return appel(`/projects/${arg(0)}/preflight-master${qs ? `?${qs}` : ""}`);
  },

  async export() {
    const genres = {
      "avec-texte": "export-avec-texte",
      "sans-texte": "export-sans-texte",
      calques: "export-calques",
      pdf: "export-pdf-lecture",
      master: "export-master",
    };
    const kind = genres[o.kind ?? "pdf"];
    if (!kind) {
      throw new Error(
        `Genre inconnu. Au choix : ${Object.keys(genres).join(", ")}.`,
      );
    }
    const lancement = await appel(`/projects/${arg(0)}/jobs`, {
      method: "POST",
      body: {
        kind,
        params: {
          ...(typeof o.locale === "string" ? { locale: o.locale } : {}),
          ...(typeof o.planches === "string"
            ? { plancheIds: o.planches.split(",") }
            : {}),
          // Les pages écrites comme à l'impression : « 1-5, 8, couv, 4e ».
          ...(typeof o.pages === "string" ? { pages: o.pages } : {}),
          // Les réglages d'imprimeur du master ; les défauts sont ceux de
          // l'atelier (A4, 3 mm, traits, CMYK).
          ...(kind === "export-master" ? rognageDe() : {}),
          // L'étape : « assemblage » (le PDF de contrôle, RGB, au format
          // rogné, sans fond perdu) ou « final » (le fichier de l'imprimeur).
          ...(kind === "export-master" && typeof o.etape === "string"
            ? { etape: o.etape }
            : {}),
          // Le fond perdu : « miroir » (gratuit, par défaut) ou « bria » (la
          // matière générée par `fond-perdu`, fabriquée avant).
          ...(kind === "export-master" && typeof o.methode === "string"
            ? { methode: o.methode }
            : {}),
          ...(kind === "export-master" && o["fond-perdu"] !== undefined
            ? { fondPerduMm: Number(o["fond-perdu"]) }
            : {}),
          ...(kind === "export-master" && o["sans-traits"] ? { traitsDeCoupe: false } : {}),
          ...(kind === "export-master" && o.rgb ? { cmyk: false } : {}),
          // Le rembord d'une couverture à plat (15 mm par défaut) : ce qui
          // se replie sur le carton.
          ...(kind === "export-master" && o.rembord !== undefined
            ? { rembordMm: Number(o.rembord) }
            : {}),
          ...(o["exige-upscale"] ? { exigeUpscale: true } : {}),
        },
        confirmer: true,
      },
    });
    if (!o.wait || !lancement.jobId) return lancement;
    return { ...lancement, ...(await attendreJob(lancement.jobId)) };
  },
};

const fn = commandes[commande];
if (!fn) {
  console.error(
    `Commande inconnue : ${commande ?? "(aucune)"}.\n` +
      `Connues : ${Object.keys(commandes).join(", ")}.`,
  );
  process.exit(2);
}

// `Promise.resolve().then(fn)` et non `fn()` : plusieurs commandes valident
// leurs arguments AVANT tout appel réseau (« il faut --file »). Ce jet
// synchrone passait à côté du `.catch()` et sortait une trace de pile sur
// stderr, avec un stdout vide : tout appelant qui lit du JSON s'y cassait.
// Le contrat est « du JSON, toujours », y compris pour dire non.
Promise.resolve()
  .then(fn)
  .then((r) => {
    console.log(JSON.stringify(r, null, 2));
  })
  .catch((e) => {
    console.log(
      JSON.stringify({ erreur: e.message, ...(e.details ?? {}) }, null, 2),
    );
    // `exitCode` et non `exit()` : couper le processus pendant qu'une requête
    // se referme fait planter libuv sous Windows, et le code de sortie devient
    // 127 au lieu de 1, et un appelant qui teste l'échec s'y trompe.
    process.exitCode = 1;
  });

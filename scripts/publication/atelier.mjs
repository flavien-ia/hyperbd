#!/usr/bin/env node
// atelier.mjs : publie une version d'HyperBD sur l'atelier du Studio Entremondes.
//
//   node scripts/publication/atelier.mjs --archive <hyperbd-vX.Y.Z.zip> --env <fichier d'environnement de l'atelier> [--a-blanc]
//
// L'atelier ingère la version depuis la release GitHub (POST /api/plugin/publish) : il
// télécharge l'archive de la release, recalcule son empreinte et refuse tout écart. C'est
// lui qui a le dernier mot sur ce qu'il annonce à /update-hyperbd et à sa page de
// téléchargement. Préalable : la release existe (release.mjs) et le dépôt est public.
//
// Le jeton de publication est celui de l'atelier, là où il vit déjà : la ligne
// PLUGIN_PUBLISH_TOKEN du fichier d'environnement que `--env` désigne. Il est lu au moment
// de l'appel et n'est jamais affiché, ni écrit, ni passé en argument d'une commande.
//
// `--a-blanc` : rien n'est envoyé et le fichier d'environnement n'est pas ouvert. Le
// script dit ce qu'il enverrait (sans jeton), et lit ce que l'atelier annonce aujourd'hui
// (une page publique).
//
// Sortie : un objet JSON. Codes : 0 = publiée et annoncée, 1 = arrêt.

import { existsSync, readFileSync } from "node:fs";
import { adresses, AGENT, ATELIER, chemin, decrireArchive, entreeDuJournal, lireOptions, rendre } from "./_commun.mjs";

const o = lireOptions();
const aBlanc = o["a-blanc"] === true;

/** Le jeton, lu dans le fichier d'environnement de l'atelier. Jamais rendu par ce script. */
function lireJeton(fichier) {
  for (const ligne of readFileSync(fichier, "utf8").split(/\r?\n/)) {
    const m = /^\s*PLUGIN_PUBLISH_TOKEN\s*=\s*(.*)$/.exec(ligne);
    if (m) return m[1].trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

/** Ce que l'atelier annonce aujourd'hui : la version courante et son empreinte. */
async function courante() {
  try {
    const r = await fetch(`${ATELIER}/api/plugin/current`, { headers: { "User-Agent": AGENT } });
    if (!r.ok) return { lisible: false, statut: r.status };
    const d = await r.json();
    return { lisible: true, version: d.version ?? null, sha256: d.sha256 ?? null };
  } catch (e) {
    return { lisible: false, erreur: e?.message || String(e) };
  }
}

const SENS = {
  409: "Cette version existe déjà sur l'atelier : rien de cassé, rien de changé.",
  422: "L'empreinte recalculée par l'atelier n'est pas celle de l'archive : ce que GitHub sert n'est pas ce qui a été construit. Ne pas insister ; vérifier la release, retéléverser l'archive et sa signature, republier.",
  502: "L'atelier n'a pas pu télécharger l'archive : la release existe-t-elle, le dépôt est-il public ?",
  401: "Jeton de publication refusé par l'atelier.",
  503: "L'atelier n'a pas de jeton de publication configuré de son côté.",
};

try {
  if (typeof o.archive !== "string" || typeof o.env !== "string") {
    rendre({ ok: false, message: "Attendu : --archive <hyperbd-vX.Y.Z.zip> --env <fichier d'environnement de l'atelier> [--a-blanc]" }, 1);
  } else {
    const archive = decrireArchive(chemin(o.archive));
    const version = archive.version;
    const fEnv = chemin(o.env);
    const entree = entreeDuJournal(version);
    const a = adresses(version);
    const corps = { version, tag: `v${version}`, sha256: archive.sha256, changelog: entree ?? "", assetUrl: a.archive, releaseUrl: a.release, setCurrent: true };

    if (aBlanc) {
      rendre({
        ok: true,
        a_blanc: true,
        version,
        ferait: `POST ${ATELIER}/api/plugin/publish, avec le jeton de publication lu dans le fichier d'environnement de l'atelier, puis lecture de ${ATELIER}/api/plugin/current`,
        corps,
        constats: { fichier_d_environnement_present: existsSync(fEnv), entree_du_journal: entree !== null, atelier_aujourd_hui: await courante() },
        message: "Rien n'a été envoyé, et le fichier d'environnement n'a pas été ouvert.",
      });
    } else if (entree === null) {
      rendre({ ok: false, reason: "journal-sans-entree", message: `CHANGELOG.md n'a pas d'entrée « ## v${version} » : rien n'est publié.` }, 1);
    } else if (!existsSync(fEnv)) {
      rendre({ ok: false, reason: "environnement-absent", message: "Le fichier d'environnement de l'atelier est introuvable à l'adresse donnée par --env : la version n'est pas publiée sur l'atelier, donc pas téléchargeable depuis lui." }, 1);
    } else {
      const jeton = lireJeton(fEnv);
      if (!jeton) {
        rendre({ ok: false, reason: "jeton-absent", message: "PLUGIN_PUBLISH_TOKEN manque dans le fichier d'environnement de l'atelier : la version n'est pas publiée sur l'atelier." }, 1);
      } else {
        const r = await fetch(`${ATELIER}/api/plugin/publish`, {
          method: "POST",
          headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json", "User-Agent": AGENT },
          body: JSON.stringify(corps),
        });
        let reponse = null;
        try {
          reponse = await r.json();
        } catch {
          reponse = null;
        }
        if (r.status !== 201) {
          rendre({ ok: false, reason: `atelier-${r.status}`, statut: r.status, message: SENS[r.status] ?? "L'atelier a refusé la publication.", reponse }, 1);
        } else {
          const apres = await courante();
          const annoncee = apres.lisible && apres.version === version && apres.sha256 === archive.sha256;
          rendre(
            {
              ok: annoncee,
              version,
              sha256: archive.sha256,
              taille: reponse?.sizeBytes ?? null,
              atelier: apres,
              ...(annoncee ? {} : { message: "L'atelier a accepté la version, mais n'annonce pas encore cette version avec cette empreinte : le dire, ne pas boucler." }),
            },
            annoncee ? 0 : 1,
          );
        }
      }
    }
  }
} catch (e) {
  rendre({ ok: false, message: e?.message || String(e) }, 1);
}

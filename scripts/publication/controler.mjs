#!/usr/bin/env node
// controler.mjs : contrôle, une fois la version publiée, ce que GitHub et l'atelier servent
// vraiment, de bout en bout.
//
//   node scripts/publication/controler.mjs --archive <hyperbd-vX.Y.Z.zip> [--a-blanc]
//
// Quatre contrôles, tous en lecture :
//   1. l'étiquette v<version> est sur GitHub, et GitHub reconnaît-il sa signature ;
//   2. la release porte ses dix fichiers ;
//   3. l'archive et sa signature servies par GitHub sont celles qu'on a construites :
//      même empreinte, signature bonne contre scripts/update/allowed_signers ;
//   4. les quatre archives des autres assistants, telles que l'atelier les relaie, se
//      vérifient avec leur signature publiée ; et l'atelier annonce cette version, avec
//      cette empreinte.
//
// Ce qui est téléchargé reste en mémoire : rien n'est écrit sur le disque. Une étiquette
// que GitHub ne « vérifie » pas reste valide (elle se vérifie hors GitHub, avec la clé de
// SECURITY.md) : la raison est rendue, sans arrêter.
//
// `--a-blanc` : aucun appel. Le script dit ce qu'il contrôlerait.
//
// Sortie : un objet JSON. Codes : 0 = tout concorde, 1 = un écart.

import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { adresses, AGENT, archivesPortees, ATELIER, chemin, CIBLES, decrireArchive, depot, lireOptions, PLUGIN, RACINE, rendre } from "./_commun.mjs";
import { verifierSignature } from "../update/signature.mjs";

const o = lireOptions();
const aBlanc = o["a-blanc"] === true;
const lancer = (commande, args) => spawnSync(commande, args, { cwd: RACINE, encoding: "utf8", windowsHide: true });
const sha = (octets) => createHash("sha256").update(octets).digest("hex");

async function telecharger(adresse) {
  const r = await fetch(adresse, { headers: { "User-Agent": AGENT }, redirect: "follow" });
  if (!r.ok) throw new Error(`${adresse} a répondu ${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

try {
  if (typeof o.archive !== "string") {
    rendre({ ok: false, message: "Attendu : --archive <hyperbd-vX.Y.Z.zip> [--a-blanc]" }, 1);
  } else {
    const archive = decrireArchive(chemin(o.archive));
    const version = archive.version;
    const tag = `v${version}`;
    const repo = depot();
    const a = adresses(version);
    const attendus = [archive.fichier, ...archivesPortees(archive.fichier, version).map((p) => p.fichier)].flatMap((f) => [path.basename(f), `${path.basename(f)}.sig`]).sort();

    if (aBlanc) {
      rendre({
        ok: true,
        a_blanc: true,
        version,
        ferait: [
          `lire si l'étiquette ${tag} est sur ${repo} et si GitHub reconnaît sa signature`,
          `lire les fichiers de la release ${tag} et les comparer aux dix attendus`,
          `télécharger ${a.archive} et sa signature, comparer l'empreinte à ${archive.sha256}, vérifier la signature`,
          ...CIBLES.map((c) => `télécharger ${ATELIER}/api/plugin/download?target=${c} et sa signature publiée, vérifier la signature`),
          `lire ${ATELIER}/api/plugin/current : version ${version}, empreinte ${archive.sha256}`,
        ],
        fichiers_attendus: attendus,
        message: "Aucun appel n'a été fait.",
      });
    } else {
      const ecarts = [];
      const constats = {};

      // 1. L'étiquette.
      const objet = lancer("git", ["rev-parse", "-q", "--verify", `refs/tags/${tag}`]);
      if (objet.status !== 0) ecarts.push(`l'étiquette ${tag} n'existe pas dans ce dépôt`);
      else {
        const v = lancer("gh", ["api", `repos/${repo}/git/tags/${objet.stdout.trim()}`, "--jq", '"\\(.verification.verified) \\(.verification.reason)"']);
        constats.etiquette = v.status === 0 ? v.stdout.trim() : "illisible sur GitHub";
        if (v.status !== 0) ecarts.push(`l'étiquette ${tag} ne se lit pas sur GitHub (est-elle poussée ?)`);
      }

      // 2. Les dix fichiers.
      const vue = lancer("gh", ["release", "view", tag, "--repo", repo, "--json", "assets", "--jq", "[.assets[].name]"]);
      let publies = [];
      try {
        publies = vue.status === 0 ? JSON.parse(vue.stdout).sort() : [];
      } catch {
        publies = [];
      }
      constats.fichiers_de_la_release = publies;
      const absents = attendus.filter((f) => !publies.includes(f));
      if (absents.length) ecarts.push(`il manque à la release : ${absents.join(", ")}`);

      // 3. L'archive et sa signature, telles que GitHub les sert.
      try {
        const zip = await telecharger(a.archive);
        const sig = (await telecharger(a.signature)).toString("utf8");
        constats.archive_servie = sha(zip);
        if (constats.archive_servie !== archive.sha256) ecarts.push("l'archive servie par GitHub n'a pas l'empreinte de celle qu'on a construite");
        const v = verifierSignature(zip, sig);
        constats.signature_de_l_archive = v.ok;
        if (!v.ok) ecarts.push("la signature servie par GitHub ne vaut pas pour l'archive servie");
      } catch (e) {
        ecarts.push(`archive ou signature illisible sur GitHub : ${e.message}`);
      }

      // 4. Les archives des autres assistants, par l'atelier, et ce que l'atelier annonce.
      constats.portages = {};
      for (const cible of CIBLES) {
        try {
          const zip = await telecharger(`${ATELIER}/api/plugin/download?target=${cible}`);
          const sig = (await telecharger(a.signaturePortee(cible))).toString("utf8");
          const v = verifierSignature(zip, sig);
          constats.portages[cible] = v.ok;
          if (!v.ok) ecarts.push(`l'archive de ${cible} servie par l'atelier ne se vérifie pas avec sa signature publiée`);
        } catch (e) {
          constats.portages[cible] = false;
          ecarts.push(`archive de ${cible} : ${e.message}`);
        }
      }
      try {
        const r = await fetch(`${ATELIER}/api/plugin/current`, { headers: { "User-Agent": AGENT } });
        const d = r.ok ? await r.json() : {};
        constats.atelier = { version: d.version ?? null, sha256: d.sha256 ?? null };
        if (d.version !== version || d.sha256 !== archive.sha256) ecarts.push(`l'atelier annonce ${d.version ?? "?"} (${d.sha256 ?? "sans empreinte"}), pas ${version} avec l'empreinte de l'archive`);
      } catch (e) {
        ecarts.push(`l'atelier ne répond pas : ${e.message}`);
      }

      rendre({ ok: ecarts.length === 0, version, sha256: archive.sha256, constats, ecarts, archive: `${PLUGIN}-${tag}.zip` }, ecarts.length ? 1 : 0);
    }
  }
} catch (e) {
  rendre({ ok: false, message: e?.message || String(e) }, 1);
}

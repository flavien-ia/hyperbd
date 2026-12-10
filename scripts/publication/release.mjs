#!/usr/bin/env node
// release.mjs : crée la release GitHub d'une version d'HyperBD, avec ses dix fichiers et
// son empreinte dans les notes.
//
//   node scripts/publication/release.mjs --archive <hyperbd-vX.Y.Z.zip> [--completer] [--a-blanc]
//
// Les dix fichiers partent ensemble : l'archive et sa signature, puis les quatre archives
// des autres assistants et leurs signatures, toutes posées à côté de l'archive. Les notes
// sont l'entrée du journal de la version, un trait, puis le bloc technique : l'atelier rend
// aux gens ce qui précède le trait, et lit l'empreinte dans ce qui le suit.
//
// Préalables, vérifiés ici : l'étiquette v<version> existe et elle est sur GitHub (la
// release en a besoin), chaque archive a sa signature, le journal a l'entrée de la version.
// Une release qui existe déjà n'est pas refaite : `--completer` réécrit ses notes et
// retéléverse les fichiers (une archive retéléversée doit avoir été resignée).
//
// Le script passe par `gh`, avec le compte déjà connecté sur le poste : il ne lit ni
// n'affiche aucun jeton.
//
// `--a-blanc` : rien n'est créé ni téléversé. Le script dit la commande qu'il lancerait,
// les notes qu'il écrirait, les fichiers présents ou manquants, et lit (sans rien changer)
// si la release existe déjà et quels fichiers elle porte.
//
// Sortie : un objet JSON. Codes : 0 = release créée (ou complétée), 1 = arrêt.

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { archivesPortees, chemin, decrireArchive, depot, entreeDuJournal, lireOptions, PLUGIN, RACINE, rendre } from "./_commun.mjs";

const o = lireOptions(process.argv.slice(2), ["completer"]);
const aBlanc = o["a-blanc"] === true;
const lancer = (commande, args) => spawnSync(commande, args, { cwd: RACINE, encoding: "utf8", windowsHide: true });

try {
  if (typeof o.archive !== "string") {
    rendre({ ok: false, message: "Attendu : --archive <hyperbd-vX.Y.Z.zip> [--completer] [--a-blanc]" }, 1);
  } else {
    const archive = decrireArchive(chemin(o.archive));
    const version = archive.version;
    const tag = `v${version}`;
    const repo = depot();
    const fichiers = [archive.fichier, ...archivesPortees(archive.fichier, version).map((p) => p.fichier)].flatMap((f) => [f, `${f}.sig`]);
    const manquants = fichiers.filter((f) => !existsSync(f)).map((f) => path.basename(f));

    const entree = entreeDuJournal(version);
    const commit = lancer("git", ["rev-parse", "-q", "--verify", `${tag}^{commit}`]);
    const commitTague = commit.status === 0 ? commit.stdout.trim() : null;
    const notes =
      `${entree ?? `## ${version}`}\n\n---\n\n` +
      `SHA-256 de l'archive \`${PLUGIN}-${tag}.zip\` : \`${archive.sha256}\`\n\n` +
      `Commit tagué : \`${commitTague ?? "(étiquette absente)"}\`\n\n` +
      `Signature de l'archive : \`${PLUGIN}-${tag}.zip.sig\` (\`ssh-keygen -Y sign -n file\`, clé publiée dans SECURITY.md).\n\n` +
      "`/update-hyperbd` vérifie cette signature et cette empreinte de lui-même et refuse d'installer en cas d'écart. Voir SECURITY.md.\n";
    const creer = ["release", "create", tag, ...fichiers, "--repo", repo, "--title", tag, "--notes-file", "<notes>"];

    // Lectures seules : l'étiquette est-elle sur GitHub, la release existe-t-elle déjà ?
    const distant = lancer("git", ["ls-remote", "--tags", "origin", tag]);
    const tagPousse = distant.status === 0 ? distant.stdout.includes(`refs/tags/${tag}`) : null;
    const vue = lancer("gh", ["release", "view", tag, "--repo", repo, "--json", "assets", "--jq", "[.assets[].name]"]);
    let publies = null;
    if (vue.status === 0) {
      try {
        publies = JSON.parse(vue.stdout);
      } catch {
        publies = null;
      }
    }
    const attendus = fichiers.map((f) => path.basename(f)).sort();
    const constats = {
      depot: repo,
      etiquette: tag,
      commit_tague: commitTague,
      etiquette_sur_github: tagPousse,
      entree_du_journal: entree !== null,
      fichiers_attendus: attendus,
      fichiers_manquants: manquants,
      release_deja_la: publies !== null,
      ...(publies !== null ? { fichiers_de_la_release: [...publies].sort(), memes_noms_que_la_release: JSON.stringify([...publies].sort()) === JSON.stringify(attendus) } : {}),
    };

    if (aBlanc) {
      rendre({
        ok: true,
        a_blanc: true,
        version,
        sha256: archive.sha256,
        ferait: publies !== null ? `la release ${tag} existe déjà : rien, sauf avec --completer (gh release edit, puis gh release upload --clobber)` : `gh ${creer.map((a) => (a === "<notes>" ? a : path.basename(a) === a ? a : `"${a}"`)).join(" ")}`,
        notes,
        constats,
        message: "Rien n'a été créé ni téléversé.",
      });
    } else if (manquants.length) {
      rendre({ ok: false, reason: "fichiers-manquants", constats, message: `Il manque ${manquants.join(", ")} : une release sans ses signatures ou sans ses archives portées est une version que certains ne peuvent pas recevoir. Rien n'est créé.` }, 1);
    } else if (entree === null) {
      rendre({ ok: false, reason: "journal-sans-entree", constats, message: `CHANGELOG.md n'a pas d'entrée « ## ${version} » : rien n'est créé.` }, 1);
    } else if (!commitTague || tagPousse !== true) {
      rendre({ ok: false, reason: "etiquette-absente", constats, message: `L'étiquette ${tag} n'est pas sur GitHub : la release en a besoin. La pousser d'abord (c'est l'export qui le fait, avec l'accord de la personne).` }, 1);
    } else if (publies !== null && !o.completer) {
      rendre({ ok: false, reason: "release-deja-la", constats, message: `La release ${tag} existe déjà. Pour réécrire ses notes et retéléverser ses fichiers : --completer.` }, 1);
    } else {
      const boite = mkdtempSync(path.join(tmpdir(), "hyperbd-release-"));
      try {
        const fNotes = path.join(boite, `notes-${tag}.md`);
        writeFileSync(fNotes, notes, "utf8");
        const etapes = [];
        if (publies !== null) {
          etapes.push(["release", "edit", tag, "--repo", repo, "--notes-file", fNotes]);
          etapes.push(["release", "upload", tag, ...fichiers, "--repo", repo, "--clobber"]);
        } else {
          etapes.push(creer.map((a) => (a === "<notes>" ? fNotes : a)));
        }
        let echec = null;
        for (const e of etapes) {
          const r = lancer("gh", e);
          if (r.status !== 0) {
            echec = `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().slice(0, 400);
            break;
          }
        }
        if (echec) rendre({ ok: false, reason: "gh-en-echec", constats, message: "GitHub a refusé : la release n'est pas faite, ou pas complète.", detail: echec }, 1);
        else rendre({ ok: true, version, sha256: archive.sha256, release: `https://github.com/${repo}/releases/tag/${tag}`, fichiers: attendus, completee: publies !== null });
      } finally {
        rmSync(boite, { recursive: true, force: true });
      }
    }
  }
} catch (e) {
  rendre({ ok: false, message: e?.message || String(e) }, 1);
}

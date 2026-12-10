#!/usr/bin/env node
// signer.mjs : signe une archive d'HyperBD avec la clé de publication, puis vérifie la
// signature comme le fera /update-hyperbd, contre la clé que porte le dépôt
// (scripts/update/allowed_signers).
//
//   node scripts/publication/signer.mjs --zip <hyperbd-vX.Y.Z.zip> --cle <clé publique> [--ports] [--resigner] [--a-blanc]
//
// La clé privée n'est jamais lue ni affichée : `--cle` désigne la clé PUBLIQUE, et
// ssh-keygen demande la signature à l'agent SSH du poste, où la clé privée est chargée.
// Sous Windows, c'est le ssh-keygen du système (System32/OpenSSH) qui parle à cet agent ;
// celui de Git Bash ne le voit pas.
//
// `--ports` signe, à la place de l'archive, les quatre archives des autres assistants
// posées à côté d'elle (hyperbd-vX.Y.Z-<assistant>.zip). Une signature déjà là et bonne
// est gardée ; une signature déjà là et fausse arrête tout, sauf avec `--resigner` (une
// archive reconstruite se resigne : une signature ne vaut que pour les octets signés).
//
// Un échec arrête la publication : une archive sans signature valide est une version
// que personne ne peut recevoir par /update-hyperbd.
//
// `--a-blanc` : rien n'est signé ni écrit. Le script dit ce qu'il ferait et ce qu'il
// constate (l'outil, la clé publique, si l'agent tient la clé, si c'est bien la clé
// embarquée), sans jamais afficher une clé.
//
// Sortie : un objet JSON. Codes : 0 = tout est signé et vérifié, 1 = arrêt.

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { archivesPortees, chemin, decrireArchive, lireOptions, rendre } from "./_commun.mjs";
import { ESPACE, FICHIER_SIGNATAIRES, PRINCIPAL, trouverSshKeygen, verifierSignature } from "../update/signature.mjs";

const o = lireOptions(process.argv.slice(2), ["ports", "resigner"]);
const aBlanc = o["a-blanc"] === true;

/** Le corps d'une clé publique (son second champ), pour comparer deux clés sans les afficher. */
const corpsDeCle = (ligne) => /\b(ssh-[a-z0-9-]+|ecdsa-[a-z0-9-]+)\s+(AAAA[0-9A-Za-z+/=]+)/.exec(ligne)?.[2] ?? null;

/** L'agent SSH tient-il cette clé ? true, false, ou null quand on ne peut pas le savoir. */
function agentTient(keygen, corps) {
  if (!corps) return null;
  const voisin = path.isAbsolute(keygen) ? path.join(path.dirname(keygen), process.platform === "win32" ? "ssh-add.exe" : "ssh-add") : "ssh-add";
  const r = spawnSync(existsSync(voisin) || !path.isAbsolute(voisin) ? voisin : "ssh-add", ["-L"], { encoding: "utf8", windowsHide: true });
  if (r.error || (r.status !== 0 && !/no identities/i.test(`${r.stdout}${r.stderr}`))) return null;
  return String(r.stdout ?? "")
    .split(/\r?\n/)
    .some((l) => corpsDeCle(l) === corps);
}

try {
  if (typeof o.zip !== "string" || typeof o.cle !== "string") {
    rendre({ ok: false, message: "Attendu : --zip <hyperbd-vX.Y.Z.zip> --cle <clé publique> [--ports] [--resigner] [--a-blanc]" }, 1);
  } else {
    const archive = decrireArchive(chemin(o.zip));
    const cle = chemin(o.cle);
    const cibles = o.ports ? archivesPortees(archive.fichier, archive.version).map((p) => p.fichier) : [archive.fichier];
    const keygen = trouverSshKeygen();
    const clePresente = existsSync(cle);
    const corps = clePresente ? corpsDeCle(readFileSync(cle, "utf8")) : null;
    const embarquee = existsSync(FICHIER_SIGNATAIRES)
      ? corpsDeCle(
          readFileSync(FICHIER_SIGNATAIRES, "utf8")
            .split(/\r?\n/)
            .filter((l) => l.trim() && !l.trim().startsWith("#"))
            .join("\n"),
        )
      : null;
    const constats = {
      ssh_keygen: keygen,
      cle_publique_presente: clePresente,
      cle_publique_est_celle_embarquee: corps !== null && embarquee !== null ? corps === embarquee : null,
      cle_dans_l_agent: keygen ? agentTient(keygen, corps) : null,
      fichiers: cibles.map((f) => ({ fichier: f, present: existsSync(f), signature_deja_la: existsSync(`${f}.sig`) })),
    };

    if (aBlanc) {
      rendre({
        ok: true,
        a_blanc: true,
        version: archive.version,
        ferait: cibles.map((f) => `signer ${path.basename(f)} (ssh-keygen -Y sign -n ${ESPACE}, par l'agent SSH), écrire ${path.basename(f)}.sig, puis vérifier la signature contre scripts/update/allowed_signers (principal ${PRINCIPAL})`),
        constats,
        message: "Rien n'a été signé ni écrit.",
      });
    } else if (!keygen) {
      rendre({ ok: false, reason: "ssh-keygen-absent", constats, message: "ssh-keygen (OpenSSH) est introuvable : la publication s'arrête ici." }, 1);
    } else if (!clePresente) {
      rendre({ ok: false, reason: "cle-absente", constats, message: "La clé publique de publication est introuvable à l'adresse donnée par --cle : la publication s'arrête ici." }, 1);
    } else if (constats.cle_publique_est_celle_embarquee === false) {
      rendre({ ok: false, reason: "autre-cle", constats, message: "La clé donnée n'est pas celle de scripts/update/allowed_signers (et de SECURITY.md) : rien n'est signé, rien ne se publie." }, 1);
    } else {
      const absents = cibles.filter((f) => !existsSync(f));
      if (absents.length) {
        rendre({ ok: false, reason: "archive-absente", constats, message: `Archive(s) à signer absente(s) : ${absents.map((f) => path.basename(f)).join(", ")}.` }, 1);
      } else {
        const signes = [];
        let arret = null;
        for (const f of cibles) {
          const sig = `${f}.sig`;
          if (existsSync(sig)) {
            const deja = verifierSignature(readFileSync(f), readFileSync(sig, "utf8"));
            if (deja.ok) {
              signes.push({ fichier: f, signature: sig, deja_la: true });
              continue;
            }
            if (!o.resigner) {
              arret = { reason: "signature-fausse-deja-la", message: `${path.basename(sig)} existe et ne vaut pas pour cette archive. Une archive reconstruite se resigne exprès : relancer avec --resigner.` };
              break;
            }
            rmSync(sig);
          }
          const r = spawnSync(keygen, ["-Y", "sign", "-f", cle, "-n", ESPACE, f], { encoding: "utf8", windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
          if (r.status !== 0 || !existsSync(sig) || statSync(sig).size === 0) {
            arret = {
              reason: "signature-impossible",
              message: `La signature de ${path.basename(f)} n'a pas pu se faire : la clé de publication est-elle chargée dans l'agent SSH du poste ? La personne la charge elle-même dans un terminal (ssh-add, avec sa phrase de passe, jamais dans la conversation), puis on reprend à cette étape.`,
              detail: `${r.stdout ?? ""}${r.stderr ?? ""}`.trim().slice(0, 300),
            };
            break;
          }
          const v = verifierSignature(readFileSync(f), readFileSync(sig, "utf8"));
          if (!v.ok) {
            arret = { reason: "signature-non-verifiee", message: `La signature de ${path.basename(f)} ne se vérifie pas contre scripts/update/allowed_signers : ne rien publier.`, detail: v.detail ?? v.message };
            break;
          }
          signes.push({ fichier: f, signature: sig, deja_la: false });
        }
        if (arret) rendre({ ok: false, ...arret, signes, constats }, 1);
        else rendre({ ok: true, version: archive.version, signataire: PRINCIPAL, signes });
      }
    }
  }
} catch (e) {
  rendre({ ok: false, message: e?.message || String(e) }, 1);
}

#!/usr/bin/env node
// guard-forbidden - Before a shell command or a file write: applies the
// forbidden rows of the manifest that carry a pattern. "bloquer" refuses,
// "demander" asks the person for a written approval (production releases).
//
// A manifest that is there and can no longer be read: the person is asked before a file is
// written (the ceiling guard asks before a command, once is enough).
//
// This harness, once installed, also asks before a call of its own manifest script that
// would lower one of its protections (a forbidden row removed, a read-only tool removed or
// opened for writing, a refusal turned into a question, the manifest started again). The
// person who uses a harness is not always the one who built it: its guards must not be
// lowered behind their back. Asked, never refused: with their yes, the change is made.

import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ask, deny, forbiddenVerdict, isWriter, loweringVerdict, messages, pluginManifestState, runHook, sameFolder, UNREADABLE } from "../scripts/lib/hooks.mjs";

const here = dirname(fileURLToPath(import.meta.url));

await runHook("guard-forbidden", (event) => {
  const { manifest, unreadable } = pluginManifestState(here);
  if (unreadable) return isWriter(event) ? ask(UNREADABLE) : undefined;
  const msg = messages(manifest?.identity.language);
  const v = forbiddenVerdict(manifest, event);
  if (v?.response === "bloquer") return deny(msg.forbiddenDeny(v.text));
  const lower = loweringVerdict(event);
  if (lower && sameFolder(lower.root, join(here, ".."))) return ask(`${msg.lowering[lower.kind](lower.name)} ${msg.lowering.ask}`);
  if (v) ask(msg.forbiddenAsk(v.text));
});

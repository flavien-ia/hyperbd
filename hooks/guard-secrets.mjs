#!/usr/bin/env node
// guard-secrets - Before a file is written: refuses to write a key, a token
// or a password in a file. A .env file outside a harness is left alone.

import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { deny, messages, pluginManifest, runHook, secretsVerdict } from "../scripts/lib/hooks.mjs";

const here = dirname(fileURLToPath(import.meta.url));

await runHook("guard-secrets", (event) => {
  const v = secretsVerdict(event, { scope: "everywhere" });
  if (!v) return;
  let lang = "fr";
  try {
    lang = pluginManifest(here)?.identity.language ?? "fr";
  } catch {}
  deny(messages(lang).secret(v.kind));
});

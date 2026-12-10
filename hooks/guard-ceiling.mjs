#!/usr/bin/env node
// guard-ceiling - Before a shell command or an MCP tool call: for each tool
// the manifest opens read-only, blocks what writes (SQL write verbs, HTTP
// requests other than GET towards its guarded hosts, write sub-commands of
// its guarded commands). A second line: the real barrier is a read-only access.
//
// A manifest that is gone leaves nothing to apply. A manifest that is there and can no
// longer be read (broken, emptied) must not open the harness: the person is asked.

import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ask, ceilingVerdict, deny, messages, pluginManifestState, runHook, UNREADABLE } from "../scripts/lib/hooks.mjs";

const here = dirname(fileURLToPath(import.meta.url));

await runHook("guard-ceiling", (event) => {
  const { manifest, unreadable } = pluginManifestState(here);
  if (unreadable) return ask(UNREADABLE);
  const v = ceilingVerdict(manifest, event);
  if (v) deny(messages(manifest?.identity.language).ceiling(v.tool, v.why));
});

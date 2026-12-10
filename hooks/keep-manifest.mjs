#!/usr/bin/env node
// keep-manifest - Before a write: refuses a direct write of MANIFEST.md and
// points to the script that keeps it. After a skill of a harness changed:
// reminds to bring the manifest in step.

import { deny, fileOf, languageOf, manifestWriteVerdict, messages, remind, runHook, skillChanged } from "../scripts/lib/hooks.mjs";

await runHook("keep-manifest", (event) => {
  const lang = languageOf(null, fileOf(event) ?? event.cwd ?? process.cwd());
  if (event.hook_event_name === "PostToolUse") {
    if (skillChanged(event)) remind("PostToolUse", messages(lang).skillChanged);
    return;
  }
  if (manifestWriteVerdict(event)) deny(messages(lang).manifest);
});

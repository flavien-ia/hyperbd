# /update-hyperbd

Updates the HyperBD plugin to the latest published version, after checking that what it downloads is exactly what the author published.

## When to use it

When you want to know whether your plugin is up to date, or to update it. You can also say "update HyperBD" or "is there a new version?".

HyperBD can be installed in two ways, and only one of them needs this command:

- **Uploaded by hand into Claude Desktop** (the archive from the documentation page): nobody tells you that a version has come out. This is the case this command exists for.
- **Tracked by Claude Code** (installed from its plugin list, on the command line): Claude Code keeps the plugin up to date itself. Here, Claude only gives you the command to type in Claude Code, and stops. Replacing the files behind Claude Code's back would put it at odds with what it believes it has installed.

You do not need to know which case you are in: Claude reads it, it does not guess.

## How it works

Claude shows progress as a short checklist.

1. **Check**: Claude looks at how your plugin was installed and whether a more recent version exists. Four outcomes:
   - the workshop does not answer: Claude tells you to try again a little later, and stops;
   - your plugin is tracked by Claude Code: Claude gives you both versions (yours and the published one) and the command to type in Claude Code, then stops. Nothing is downloaded;
   - your plugin is already up to date: Claude tells you so, with your version number, and stops;
   - a new version exists and your plugin was uploaded by hand: Claude announces its number and yours, and asks whether it should download and install it. It waits for your yes.

2. **Download**: the archive is downloaded, then checked on its own, in two stages.

   First the signature. It is published with the archive, and checked with the publication key carried by the version of HyperBD already installed on your computer, before the archive is even opened. On a refusal, nothing is kept and nothing is installed:
   - this version has no published signature (publication in progress, or an archive that is not HyperBD's): Claude tells you to try again later;
   - the signature does not match the archive, or was not made with HyperBD's publication key: this is the sign of an archive that is not the author's. Claude tells you so, and will never offer to install it another way;
   - your computer does not have the tool that checks signatures, or has a version that is too old: Claude tells you how to install it for your system, and offers to run the update again afterwards. It does not install it itself without your yes;
   - the verification key is missing from your installed version: Claude tells you to reinstall the plugin from the download page.

   Then the fingerprint. It is computed on what was received, then confirmed by this version's page on GitHub, in addition to the one the workshop publishes. The archive is accepted only if GitHub confirms and no source says otherwise. If not, nothing is installed:
   - the download does not match what was published, or the published sources do not agree: Claude tells you so, and you can compare the fingerprint yourself on the version's page on GitHub. It does not retry blindly;
   - GitHub could not confirm (unreachable, or no fingerprint published for this version): Claude tells you that the archive could not be verified, and suggests trying again later or comparing the fingerprint by hand.

   None of these checks can be bypassed, even if you ask: Claude never installs an unverified archive.

   Finally, Claude compares the downloaded version with the one it announced to you. If they differ (a version released in the meantime, for instance), it tells you so and suggests trying again later, rather than installing a version you did not accept.

3. **Install**: the signature and the fingerprint are checked again on the file itself. The archive is unpacked aside, under a size limit, each file is checked, and Claude makes sure it contains a complete plugin before touching the installation in place. Only then is the old version set aside and the new one put in its place. If anything fails, the previous version is put back by itself: Claude reports what happened and stops.

4. **Wrap up**: Claude announces that the update is installed, with its number, and asks you to type `/reload-plugins` to load the new version in the conversation (if the command is not recognised, to close and reopen Claude Code). Then, depending on your installation:
   - if the old version could be kept aside, Claude tells you so: once you have checked that everything works, you can ask it to delete it. If an old version kept during an earlier update is also still there, and the plugin in place works, it offers to delete that one;
   - if it could not be kept, Claude promises no backup and only mentions it if you ask: Claude Desktop erases within a few minutes whatever it does not know next to its uploaded plugins, the backup included. It only served to go back if the swap had failed;
   - under Claude Desktop, Claude warns you that the Plugins screen will keep showing the old number, and that this is normal: the version that runs is indeed the new one.

## What it creates for you

- The new version of HyperBD, in place of the old one
- Depending on your installation, the old version kept aside until you ask to delete it

What is not done:

- If your plugin is tracked by Claude Code, nothing is downloaded or replaced: you type the command Claude gives you yourself
- If a check fails, nothing is installed
- A conversation already open keeps the old version until you type `/reload-plugins` in it, or close and reopen Claude Code
- The number shown in Claude Desktop's Plugins screen does not change

## Prerequisites

- Node.js, version 18 or later
- The workshop and GitHub reachable at the time of the update
- On your computer, the tool that checks signatures, in a recent enough version (Claude tells you how to install it if it is missing)

No account and no key: the plugin is open source, the published version is read on the workshop and the archive is downloaded without a token.

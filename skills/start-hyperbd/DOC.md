# /start-hyperbd

Gets everything ready, once, to work with HyperBD: your computer, the link between Claude Code and the workshop, then your keys, explained one by one.

## When to use it

Right after installing the plugin, before your first comic book. You can also say "install HyperBD", "get everything ready" or "let's start".

Run it again as it is if an installation stopped halfway: it goes through its checks from the start and skips what is already in place.

This command has no automatic mode: it is made of gestures that are yours alone (creating a token, entering your keys).

## How it works

Claude shows progress as a short checklist.

1. **Node.js**: Claude checks that Node.js is on your computer, in version 18 or later. It is the program the harness needs to talk to the workshop. If it is there, you move on. If it is missing, nothing gets installed without your agreement:
   - Claude first looks at what is already there (looking changes nothing on your computer);
   - it shows you the exact command it is about to run, and tells you in one sentence what it does and where it downloads from;
   - it waits for your yes. Without a yes, it installs nothing: it gives you the command so you can run it yourself if you prefer, and stops there.

   On Windows, the installation goes through winget, Microsoft's installer. On macOS, it goes through Homebrew. If that installer is itself missing, you are asked about installing it separately, before Node.js. On macOS, installing Homebrew asks for your session password: you type it, never Claude. Installing Node.js adds, if it is not already there, one line to a setting of your terminal so that Homebrew can be found afterwards, and Claude tells you so beforehand. On Linux, Node.js is installed through your distribution's package manager, or from the Node.js website.

   If the automatic installation of winget fails, Claude tells you to install it by hand (App Installer, in the Microsoft Store), then to run `/start-hyperbd` again. If Node.js still does not answer after being installed, Claude explains what was tried and asks you to close and reopen Claude Code, then to run `/start-hyperbd` again.

2. **The workshop**: Claude checks whether it already has access to your workshop. If it does, it tells you which account the access belongs to and moves on to the keys. Otherwise it needs an access token, which you create yourself:
   - you open "Mon compte" (My account) in the workshop, "Clés API" (API keys) tab;
   - under "Jetons d'API" (API tokens), you click "Créer un jeton" (Create a token), name it for instance "Claude Code", and keep the three rights ticked: Read, Write, Generate;
   - you copy it and paste it into the conversation. It will not be shown again.

   This is the only moment when something secret is pasted into the conversation, and Claude tells you so. It also tells you that the token will stay in the conversation history: that is why you create one just for Claude Code, which you can revoke in one click. If you would rather it never went through the conversation, you can type it yourself in a terminal, as `/bd-connect` offers.

   The token is checked before it is saved, in your personal folder. If it is refused, most often it was cut short when copied: Claude offers to start again.

   Claude also checks the rights of your token. Three are needed for the whole craft: reading the workshop, writing (the texts, the scenario, the lettering, launching exports) and generating (drawing, retouching, enlarging an image). A token created without the right to generate is enough to write a scenario, not to produce: Claude tells you right away, and offers to create one with all three rights rather than finding out at the first drawing.

3. **The keys**: the workshop says which ones are already in place. For each missing key, Claude explains what it is for, what it costs and how to get it. Then you paste it yourself into "Mon compte", "Clés API" tab: you click the service's card to open it, paste the key, then "Vérifier et enregistrer" (Check and save). The detailed instructions are also written in each card, once opened ("Comment obtenir la clé", How to get the key). You tell Claude when it is done, and it checks again.

   Keys never go through the conversation: "Mon compte" checks them with their service, encrypts them and never shows them again, whereas in the conversation they would stay in plain text in the history. Claude never asks you for the value of a key. If you paste one anyway, it does not repeat it, does not use it and does not write it anywhere: it tells you that its place is "Mon compte", and that you can regenerate it at the provider if you would rather it did not stay in the history.

   The four keys:
   - **OpenAI** (essential for drawing): it is used to generate the images of the pages, the characters and the settings. It is billed per image, on your OpenAI account: a few cents per image in working quality, a few tens of cents in high quality. A finished double page takes 6 to 20 generations; a strip comes to a few euros, a 24-page album to about twenty dollars, a 48 to 64-page album to 40 to 80 euros. The harness announces an estimate before any spending.
   - **Cloudflare R2** (essential for storing the images): it is used to store your images in your own space. Without it, nothing can be generated either. It is free up to 10 GB stored; beyond that, about $0.015 per GB per month, with no download fees. A bank card is required even for the free offer. Cloudflare shows three lines, and all three are pasted into the Cloudflare R2 card of "Mon compte"; the workshop creates the storage space itself, in Europe. If you prefer an access limited to a single storage space, you create it yourself first (location "European Union") and also give its name in "Mon compte"; the workshop then tells you whether a setting must be added to it, and gives it to you to paste into Cloudflare.
   - **Topaz Labs** (optional, for printing): it is used to enlarge a validated page in high definition. Everything else works without it. It is paid per use, with no subscription, about one credit per enlarged image, and it does not work with zero credits.
   - **Bria** (optional, for the print bleed): it is used to extend each page beyond its edge, for the bleed of the print master. Without it, the bleed is made by mirroring, for free. It is paid per use, about $0.04 per extended page, only once per page. The workshop always gives a figure before launching.

   Claude tells you clearly what is blocking (OpenAI and Cloudflare R2: without them, nothing gets drawn) and what can wait until the day you print (Topaz and Bria). It checks again until OpenAI and Cloudflare R2 are in place, or until you prefer to go on without them: you will then be able to write the scenario, but produce nothing, and it tells you so.

4. **The tour**: Claude shows you your projects as a short list (title, number of pages), or tells you there are none yet. Then it announces that everything is ready.

5. **The guidance**: if you have no project yet, Claude asks you one question: do you want it to guide you to your first project? Two steps then remain, your first world (your own, or an open world shared by other authors), then your first album, and the workshop's Guide follows the same steps. If you say yes, the tutorial mode is switched on and Claude tells you to type `/new-bd`. If you say no, it reminds you that `/new-bd` starts a comic book, and that `/tuto-hyperbd` is there if you change your mind.

## What it creates for you

- Node.js on your computer, if it was missing and you said yes (with, if needed and on a separate agreement, your system's installer)
- The access token to the workshop, saved in your personal folder and nowhere else: not in a project file, not in a summary
- A clear picture of your token's rights and of your keys: which are in place, which are missing, which can wait
- The tutorial mode switched on, if you asked for it

What is not done:

- No key is entered by Claude: you paste them into "Mon compte" yourself
- No project is created: to start a comic book, use `/new-bd`

## Prerequisites

- The HyperBD plugin installed
- An account on the workshop: the token and the keys are set in its "Mon compte"
- For the OpenAI key: an OpenAI account with a payment method (without credit, it is refused)
- For the Cloudflare R2 key: a Cloudflare account, with a bank card even for the free offer
- For Topaz and Bria, on printing day: an account with each, with a first batch of credits for Topaz and a payment method for Bria

Node.js does not need to be installed beforehand: the command takes care of it if it is missing.

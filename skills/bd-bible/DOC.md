# /bd-bible

Writes the world bible of your comic book, in words and with no image at all: the premise, chosen among several contrasting directions, then the bible itself and the world prompt.

## When to use it

After the brief, when you want to invent the world where the story will take place. You can also say "the bible", "let's invent the world" or "the premise". It is the first step of the world phase: `/bd-univers` chains it on its own.

If there is no brief yet, the skill goes through `/bd-brief` first: you do not build a world without knowing who you are talking to.

If your project relies on a world that is already provided (HELO, or the copy of an open world), the world already exists. The premise is not redone: Claude only writes the bible of this volume (what is at stake in it, what it adds to the world), then moves on.

## How it works

Claude shows progress as a short checklist.

1. **The starting point**: Claude rereads the brief, the architecture of the message if there is one, a bible already started, the world prompt, the texts of the world and the workbench.
2. **The premise directions**: Claude never settles for the first idea, which is also the most common one. It writes 3 to 5 directions, each from a different angle, chosen according to your subject and the transposition distance you settled on. Each direction fits in one paragraph: the premise, what it lets you tell, what it costs. They are placed on the workbench, in a group named "Prémisses, angles imposés" (Premises, imposed angles), one card per direction: you see them side by side in the Scenario view.
3. **The judging**: reviewers judge the directions on their originality and their embodiment, and on their faithfulness if your project has a source.
4. **The choice**: you are the one who decides. The premise kept is the best direction, strengthened by the best of what the others had. The discarded directions are marked as discarded on the workbench and their reason is written in the journal: a direction dropped for this volume often becomes the seed of the next one. The direction kept goes into the bible and its card leaves the workbench.
5. **The bible**: it is written section by section, in the workshop, as you go and not in one block at the end.
   - The setting: when, where, in what society. Enough to place things, no more.
   - The mechanics and their price: for each rule of the world (a technology, a power, an institution, a constraint), what it allows, what it forbids, what it costs whoever uses it, how it can be worked around and what that costs too.
   - The forces at play: if your project carries a message, each important position becomes a force, with its reasons and its blind spots. None is wrong across the board.
   - The locked conventions: how things are named, the typography of the project, what is never written. They are decided now, so that pages do not have to be redone later.
   - The seeds: what is set up without being used, for later, in a section of its own.

   What belongs to the world (it will serve again for a sequel or another medium) goes into the world: the world prompt for what every generation must say again (step 7), a text of the world for a document of the world that is reread ("Textes", Texts, tab). The bible, with what belongs to this volume, is written in a document of the project.
6. **The review**: the bible is judged on its coherence (does it contradict itself?) and on its originality (what does it resemble?), then corrected, in three passes at most. Beyond that, Claude delivers the best version, with the honest verdict and what is blocking.
7. **The world prompt**: Claude writes in a few lines what goes with every image generation (the era, the tone, what is never shown).
8. **The summary**: the premise kept and why, the three or four mechanics that structure the world, the forces at play. Claude tells you where to read the bible (the "Dossier" of the workshop) and announces what comes next: the art direction, with `/bd-da`.

What you have validated is not rewritten without Claude telling you. If your project has a source, what comes from it stays true, even transposed.

You can name the project when launching the command. With the `--auto` option, you no longer decide between the premise directions yourself: the reviewers decide, and Claude records their choice.

## What it creates for you

- The world bible, readable in the "Dossier" of the workshop
- The world prompt
- The texts of the world, if there are any, in the "Textes" tab of the world
- The discarded premise directions, kept on the workbench with their reason written in the journal

What is not done:

- No image: the world is written first, it is drawn with `/bd-da`

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- A project in the workshop, with its brief (without a brief, the skill goes through `/bd-brief` first)
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

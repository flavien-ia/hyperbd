# /bd-scenario

Builds the story of your album in the Scenario view of the workshop: the chapters and the scenes in their order, then a coherence audit, a one-page pitch to validate and the list of what the world still lacks.

## When to use it

After the world (`/bd-univers`), when the characters have their sheet (and often their face) and the art direction is set. You can also say "write the scenario" or "let's structure the story".

Without kept characters in the world, the skill stops and sends you to `/bd-univers` (or `/bd-perso`): a story is written for people.

## How it works

Claude shows progress as a short checklist, scene by scene when it writes. The work happens in the Scenario view, in two places: the story thread, where the chapters and the scenes are arranged in order, and the workbench, where ideas that are not ripe yet are placed.

1. **The starting point**: Claude rereads the brief, the bible, the scenes already placed, the workbench, the world, the target format of the album and the journal. The journal matters as much as the bible: it says what was discarded and why, so that an abandoned idea is not brought back to you.
2. **The framework**: Claude proposes 2 or 3 clearly different ways of cutting the story into chapters, placed on the workbench in a group named "Découpages" (Breakdowns), one card each. Each fits in a few lines: what each chapter does, and what it tips over on. They are judged on their dramaturgy, then you decide. The discarded breakdowns are marked as such, their reason is written in the journal; the one kept becomes the chapters of the thread, and its card leaves the workbench.
3. **The scenes**: Claude places the chapters and the scenes in the thread, in order. They arrive as proposals (dotted outline, with Retenir to keep and Écarter to discard on the card). What you reorder or move from one chapter to another, with the mouse, prevails: Claude rereads the thread before writing. Scene ideas that are not ripe yet, alternatives and bits of dialogue found along the way go on the workbench; what is kept from them then moves into the thread. Each scene carries, as soon as it is created:
   - a title that says what happens in it, not what it means;
   - a two-line synopsis (1000 characters at most), which is read on its card in the thread;
   - its place;
   - its date in the fiction, if it has one: a year, a month and a year, or a precise day, never a date as a free sentence ("the evening of the speech");
   - its page budget;
   - its cast, meaning who plays in the scene, among the characters kept in the world;
   - its settings, when they are kept in the world (a place that is not there yet is simply written down, and will be listed at the end);
   - if useful, the story threads that run through it (the main plot, a character's arc), which gives you a reading of the story thread by thread.
4. **The budget**: it is set scene by scene and added up. The total must land on the target format, set at the brief: the header of the thread shows both numbers, in red when the total overflows. If it overflows, Claude tells you so, with the figures: scenes have to be cut or merged now. If there is no target format, it sets it with you. The budget counts pages of the workshop (planches): a planche is always a double page, it is worth two printed pages, and Claude makes that clear when announcing the total.
5. **The staging**: for each scene, Claude writes who is there, what happens, what it shifts and the atmosphere, being precise about gestures and places, without describing the panels (that will be the next movement). A scene also carries notes (what it must do, what remains to be decided) and sketch lines. These sketch lines only live as long as the scene has no page: as soon as it is broken down, the workshop only shows the text lettered on its pages, and that is the one you correct. When useful, Claude adds art direction notes (what must be seen, what must not be shown) and the reason the scene exists: a scene that cannot say why it exists is cut or merged.
6. **The callbacks**: Claude links what is set up to what pays it off later. In the thread, a callback is drawn as an arc above the two cards, with a label that names the thread ("the promise kept too late"). It then checks the two symmetrical flaws: a promise not kept, and something that falls from the sky. It also adds a tension link when a scene loads a relationship, and a cause link when one scene leads to another.
7. **The documents of the world**: if your world has forces that clash, Claude writes their texts (manifesto, article, report, song, debate), whose very form embodies the thesis of their side. Each one goes into the workshop with, at the top, what it is: its nature, its date in the fiction, and how it will appear in the album.
8. **The audit**: several reviewers work in parallel, one per chapter. Each one checks the dates and the ages, the names, the mechanics of the world, the arcs, the callbacks, and the faithfulness to the message if your project has a source. Claude gathers the discrepancies, corrects, then runs a coherence review over the whole.
9. **The pitch**: Claude writes the one-page pitch (the premise, the distance, the characters, the promise made to the reader, what the album will do with its subject). It is the document that gets submitted, and it asks you to validate it: this is the milestone that commits what follows (the test page and the pages cost money, the scenario does not). As soon as you validate it, each chapter and each scene still a proposal becomes validated. This is not a formality: `/bd-dialogues` only breaks down validated scenes, and `/bd-album` only produces those. A scene you still want to discuss stays under discussion, and Claude tells you so. It then tidies the workbench and tells you what remains on it, if anything does.
10. **The list of what is missing**: a story invents along the way. Before handing back to you, Claude checks that each character who plays in a scene is kept in the world, with their sheet (for a secondary character, the short sheet is enough) and reference images, that no one is named in a synopsis or a sketch line without being in the cast, and that each place that comes back in two scenes or more has its setting in the world, with references. It lists what is missing and offers to complete it right away, with `/bd-perso` for the characters and `/bd-decors` for the places. You are the one who decides.
11. **The end**: the count of scenes, the total budget against the target format, the list of what is missing, then what comes next: completing what is missing (`/bd-perso`, `/bd-decors`), then the test page (`/bd-planche-test`).

All along, Claude treats the budget as a commitment, not as an estimate. A scene that shifts nothing is cut, merged, or owned as a breather (and it says so). And it actively looks for two scenes that would do the same job.

You can name the project when launching the command. With the `--auto` option, Claude decides between the breakdowns itself, writes the pitch and tells you it is waiting for your reading, marks the chapters and the scenes as validated as soon as the audit has passed, and moves on by itself to what the world is missing.

## What it creates for you

- In the story thread: the chapters and the scenes in their order, validated, each with its synopsis, its characters, its places, its budget and its staging
- The callbacks between scenes, and the tension and cause links
- The documents of the world, if there are any
- The one-page pitch, readable in the "Dossier" of the workshop
- A tidy workbench: what was kept has moved into the thread, the rest is discarded or has been answered
- In the journal: the discarded breakdowns with their reason, the validations, the sign-off of the pitch
- The list of the characters and places the world still lacks

What is not done:

- The final dialogue is not written: it is born with the breakdown, panel by panel, with `/bd-dialogues`. Here, sketch lines only
- The panels are not described, and no page is created
- No image is generated

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- Kept characters in the world (otherwise `/bd-univers` or `/bd-perso`)
- A target format for the album, set at the brief (otherwise Claude sets it with you)
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

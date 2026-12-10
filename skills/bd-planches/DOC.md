# /bd-planches

Produces the pages of a scene as images, one by one: the panels first, then the full page that integrates them, reviewed by a judge, validated, with the cost shown at every step.

## When to use it

After the dialogues, once a scene is broken down into pages and panels and you want it drawn. You can also ask for it in your own words: "produce the pages", "draw the scene".

Here, every round is paid for. A badly prepared page costs the same as a good one, and you only find out afterwards: that is why everything is checked before any spending.

What you can specify when you launch it:

- **The project**: the album concerned.
- **The scene** (`--scene`): the scene to produce.
- **Some pages only** (`--planches`): to produce or redo only the ones you name. If you name neither a scene nor pages, Claude asks you, suggesting the first scene not yet produced.
- **The budget** (`--budget`): in dollars, a spending ceiling, not an estimate. Reaching it stops production and returns the summary of what was done. In automatic mode, it stands as your agreement and as the ceiling: Claude does not ask you a question at each image, and never exceeds it.
- **Automatic mode** (`--auto`): the judge decides on each page, without stopping for you. In this mode, the budget is mandatory.

## How it works

1. **The checks before spending**: an access to the workshop is registered (otherwise Claude sends you to `/start-hyperbd` and stops); the graphic bible exists and the style is locked; the variants of the characters and settings are cast on the pages and have their starred reference images; the scripts and the layout are in place (the panels, the lines, the position of each panel on the double-page spread); the budget is known. If one is missing, Claude stops and tells you which, sending you to `/bd-da`, `/bd-perso`, `/bd-decors` or `/bd-dialogues`.
2. **The announcement**: the number of pages to produce, the estimated cost, and what has already been spent on the project. In guided mode, Claude waits for your yes before the first paid generation.
3. **The image quality**: if this is the first generation of the project, Claude tells you the settings (the panels in medium quality, the full page in high definition), what it costs, reminds you that you can change them at any time (by asking it, or in the workshop), asks whether they suit you and records your answer in the journal. If you have already chosen, it applies your choice.
4. **The panels**: for each page, in reading order, each panel is drawn on its own, in the shape of its slot, with its own characters and its own setting. The panels of a page are launched together, looked at together, and the best version of each is kept.
5. **The full page**: the workshop places each kept panel at its exact position on the double-page spread, and the page is generated from there: the layout is respected, the drawn panels are taken as they are, the inking, colours and light are harmonised, and the panels still empty are drawn from the script. This is the image that is read and printed: it comes out in high definition by default, or in the quality you chose.
6. **The review**: a judge examines the image blind, without knowing the intentions, with the references in front of it: the sheets of the variants cast on this page, the setting of the scene, the main art direction, and the previous validated page of the same scene, for continuity. Only the points the breakdown declared blocking lead to a correction; a defect declared tolerated is noted, not corrected.
7. **The verdict**: the judge gives one of three (validate, iterate, regenerate), and the retouch is the way to iterate when the correction concerns a single panel.
   - Validate: the version is kept.
   - Iterate: a localised defect. The judge's correction is added without touching the rest. Three rounds per page at most, the cumulative cost shown at each round.
   - Retouch: when the correction concerns a single panel (a face, a hand, an object, a detail of the setting), only that panel is repainted on the image. The rest is kept pixel for pixel, the original stays intact and the retouch arrives as one more version. It is the cheapest and safest round.
   - Regenerate: the result is off. Claude starts again from the description of the page, never from an "almost".
8. **Your decision**: in guided mode, Claude stops at every page. You look in the workshop and you are the one who decides. In automatic mode, the judge decides and everything goes to the journal: each page, its verdict, its rounds, its cost.
9. **The birth of the lettering**: once the page is validated, its bubbles are born from the lines of the script, each at the top of the panel that carries its line. This happens only once: an already lettered page that is regenerated keeps its lettering and the place of its bubbles.
10. **The summary**: the real cost (not the estimate), the validated pages, the ones waiting, the ones that needed several rounds and why, what remains fragile for what follows. A journal entry, then the announcement of what comes next: the lettering of the validated pages (`/bd-lettrage`).

Text is never drawn in the image: the image only leaves room for it. This is what later makes it possible to set the lines in the album's typeface, to translate them, and to produce a text-free export for the printer.

By default, the page always starts from its kept panels, like the "Générer la planche" button of the workshop. Starting again from the description alone, without the panels, is done only if you ask for it.

**When the image provider refuses.** Claude always tells you the reason in plain words, and what it cost.

- A safety refusal: Claude never relaunches the same request. It rewords what the image shows, aiming at the named reason (suggest, move out of frame, remove the triggering words, no real person, check the references), three rounds at most, then makes the page another way (a panel, another framing, an import) and writes it in the journal.
- Credit used up, a billing ceiling reached or a refused key: Claude stops the scene cleanly and tells you what to do. Nothing is marked as failed.
- A rate limit: Claude waits one minute, once.
- Another error: one more try, then Claude shows you the message as it is.

**Resuming.** Launching `/bd-planches` again rereads the state of the album in the workshop: which pages have an image, which one is validated, what cost what. A session interrupted in the middle of a scene resumes at the next page, with nothing to rebuild.

**What Claude does not do without telling you.** A validated page is not regenerated without it being said and written in the journal: someone may already have lettered on it. A page whose lettering is locked is finished: it does not touch it without your agreement. And if a page needs three rounds, the script is almost always the cause: Claude tells you so instead of paying for a fourth round.

## What it creates for you

- The images of the panels of each page, and the image of each full page, visible in the workshop
- The validated pages of the scene
- For each validated page, a lettering born from the script, with its bubbles at the top of their panels
- In the journal: each page produced in automatic mode (verdict, rounds, cost), the image quality chosen if this was the first generation, and the summary of the scene
- The real summary of the costs

What is not done: the fine placement of the bubbles and the validation of the lettering, which are the work of `/bd-lettrage`. No text is drawn in the images.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer, and an image key configured in the workshop
- A graphic bible, with the style locked (`/bd-da`)
- The variants of the characters and settings cast, with their starred reference images (`/bd-perso`, `/bd-decors`)
- The scripts of the pages and their layout, set by `/bd-dialogues`
- A budget: your agreement on the estimated cost in guided mode, a mandatory ceiling in automatic mode

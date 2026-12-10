# /bd-dialogues

Breaks a scene down into pages and panels, writes the dialogue in the panels, then has everything reviewed before a single image is paid for.

## When to use it

After the voice bible, when you want to go from a scene of the scenario to written pages. You can also say "write the dialogue" or "break down the scene". Nothing is drawn here and nothing costs anything: it is the last moment when correcting is free.

It handles one scene at a time, and is run again for each scene. If the session is interrupted, you pick up at the next scene without rebuilding anything.

It stops dead in three cases:

- No validated structure: it sends you to `/bd-scenario`.
- No voice bible: it sends you to `/bd-voix`. Without it, all the characters would speak with the same mouth.
- No graphic bible: it sends you to `/bd-da`. The layout template and the room for the lettering constrain the breakdown.

A scene that is already lettered is not broken down again here. If its pages have a lettering, its dialogue now lives in that lettering, and a touch-up to a line goes through the dialogue of the scene (which has become the text lettered on its pages) or through `/bd-lettrage`: a new breakdown would erase what you corrected. Breaking down a lettered scene again is a heavy decision: Claude tells you so, and only does it if you ask.

## How it works

Claude shows progress as a short checklist.

1. **The starting point**: Claude rereads the scenes, the voice bible, the graphic bible and the pages already created. It takes the scene you named, otherwise the first validated scene that has no pages yet, and rereads its synopsis, its page budget and the tensions it must shift. It also rereads its sketch lines, if there are any: they are its raw material.
2. **The breakdown**: Claude spreads the scene over its page budget and proposes a panel-by-panel grid, which you validate before it writes any line at all. For each panel:
   - the shot size (wide shot, medium shot, close-up, extreme close-up) and the angle (front, high angle, low angle, from behind), stated explicitly;
   - what happens in it: an action, a gesture, a look, concrete and visible;
   - what is said in it, if anything is said.

   While composing, it holds three things: the rhythm (breathers, meaning panels with zero or two words, and an accent, a spot where the page opens up), the last panel (it is the one that makes you want to turn the page) and the room for the lettering (the graphic bible says where the speech bubbles go, the framings leave them air).
3. **The structure of the double page**: a page of the workshop is a double page (left page, right page, binding in the middle). Claude thinks through the structure of each double page before placing it, and shows it to you: where each panel is and how much room it takes.
   - The hierarchy: a dominant panel, medium panels, small ones for the breathers, in clearly unequal sizes.
   - The two pages: the left page is read before the right one, each from top to bottom. The bottom of the right page is the punchline of the double page. A panel straddling the binding is a strong effect, kept for the big moment, and never with a face on the binding.
   - The continuity: a framing taken up from one double page to the next is placed again at the same spot and at the same size.

   Each panel also carries its own characters and its own setting.

   This is also where two album choices are made, which do not belong to the art direction: the layout (regular grid, free panels, full page, panels that overflow) and the production unit (what is made in one go).

   The layout is settled here, and written in the graphic bible. If its "Grammaire de mise en page" (Layout grammar) section is already filled in (the test page settled it, a scene is already broken down, or the album is already started), it prevails: nothing is decided again. If it says "à trancher" (to be decided), Claude settles it with you before placing the grid of the scene (the panels per page, what allows a full page, what must not repeat, the room reserved for the lettering, the signature layout effect), then writes it in the graphic bible, without touching the rest, and writes it in the journal.
4. **Writing in the panels**: Claude creates the pages and attaches them to their scene. Each panel is self-sufficient: it contains its description (shot, angle, gesture, setting, light) and its lines, one per row, preceded by the name of whoever speaks. It sticks to two to four constraints per panel, and writes in the journal, for each page, what is blocking (without which the panel no longer tells anything: a gesture, a look, an object that will come back) and what is tolerated (a detail of the setting, an approximate colour): it is this list that will decide, later, whether an image is accepted. A line carries the exact text that will be lettered, nothing else: a tone indication goes in brackets after the name of whoever speaks, and is not printed. Claude checks that the writing has indeed been saved before going further.
5. **The refusal pre-check**: Claude rereads each panel to spot what an image provider would refuse (an explicit violent act, a naked body, a recognisable real person, a brand, a minor in an ambiguous situation) and rewrites it now, choosing what the image shows and what it lets you guess (off-frame, suggestion, consequence rather than act). It is a staging choice, written in the journal, not a watering-down of the story.
6. **The mechanical check**: it does not say whether it is well written. It says that a speech bubble overflows its panel, that a page tells nothing, that a framing has not been chosen, that a forbidden dash has slipped into a line. Claude corrects until it has nothing left to report on the scene.
7. **The blind test**: the names are removed from the lines of the scene, an independent reviewer attributes them from the voice bible, relying on the voice alone and not on the subject, and the rate is counted. The lines copied from the samples of the voice bible are spotted: they would distort the measure, and Claude rewrites them before reading it. A high rate on a scene where each one keeps to their own field is read with caution.
8. **The judges**: they work in parallel. The voice judge receives the measured rate, which it reports as it is, and judges the register, the orality and the function of the lines. The visual grammar judge receives the breakdown (without images), the graphic bible and the neighbouring pages, and judges the variety, the rhythm, the continuity and the signature. A faithfulness judge is added if your project has sources. Three passes at most, with a fresh judge at each pass; beyond that, Claude delivers the best version, with the honest verdict and what is blocking.
9. **The sourced lines**: if your project has sources, Claude spots the lines that carry a verifiable claim and matches each one with a source. The link is recorded on the side of the source, never in the text of the panel, and the full correspondence (line, page, source) is written in the journal of the scene: it is the one `/bd-lettrage` will reread to place the QR codes.
10. **The journal**: one entry per scene. What was decided in the breakdown, the deliberate departures and why, the attribution rate obtained, what the judges made move.
11. **The summary**: the scene broken down and its number of pages, what is at stake in it, the attribution rate, the verdicts, and how many scenes remain. Cost in images: zero, everything is text. Claude announces what comes next: the pages of the scene, with `/bd-planches` (or `/bd-album`, if it is piloting, chains it on its own).

The lines go in the panels, never anywhere else. The lettering will be born from them, once, when the page is produced with `/bd-planches`. After that birth, the lettering prevails: as long as the page is not produced, you can therefore have things corrected here as much as needed, it is free. Between the breakdown and the birth of the lettering, a line is corrected in its panel, and the dialogue of the scene is not touched.

A few guidelines Claude applies while writing. A line that neither shifts, reveals nor holds back is filler. A character does not comment on what the image already shows. Beyond 25 words, a speech bubble eats its panel: a long speech must be worth its room. And if the scene does not fit in its page budget, Claude tells you and offers to cut, or to reopen the budget: it does not exceed it silently.

You can name the project when launching the command, and add two options:

- `--scene` followed by the name of the scene: the scene to handle. Without it, Claude takes the first validated scene that has no pages yet.
- `--auto`: Claude does not stop to have you validate the grid, nor to settle the layout if it was still to be decided. It decides itself, and writes it in the journal of the scene. This is how `/bd-album` calls it when it is itself in automatic mode.

## What it creates for you

- The pages of the scene in the workshop, attached to their scene, each with its panels: their place in the double page, their shot, their description and their lines
- In the journal, one entry for the scene: the breakdown decided, the deliberate departures, what is blocking and tolerated for each page, the attribution rate, the judges' verdicts
- If your project has sources: the link between the sourced lines and their sources
- The layout grammar written in the graphic bible, if it was still to be decided there

What is not done:

- No image is generated: to see the pages, use `/bd-planches`
- The lettering does not exist yet: it will be born from the panels when the page is produced
- Only one scene is handled at each run

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- A scenario whose scenes are validated (otherwise `/bd-scenario`)
- The voice bible (otherwise `/bd-voix`)
- The graphic bible (otherwise `/bd-da`)
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

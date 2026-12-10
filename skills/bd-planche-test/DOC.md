# /bd-planche-test

Makes a first real page, on a real scene of your story, to prove that the whole chain holds: the art direction, the characters, the settings, the generation of the panels and then of the page, the lettering.

## When to use it

After the script is signed off, once your art direction, your characters and your settings are in place, and before producing the album: the album pilot (`/bd-album`) waits for this page, validated, before it starts. You can also ask for it in your own words: "the test page", "let's try a page".

A pretty illustration proves nothing: the test page is made from a real script, in a real scene, and it can become the real page of that scene. Nothing is lost.

What you can specify when you launch it:

- **The project**: the album concerned.
- **The scene** (`--scene`): the one to make the test page on. Without it, Claude takes the benchmark scene of the art direction (the journal names it), and failing that suggests a short, representative scene (two main characters, a recurring setting, some action and some dialogue).
- **Automatic mode** (`--auto`): Claude validates the page itself if the judge's review validates it, and tells you so. It settles the layout and the lettering treatments itself if they were still to be decided, and records it in the journal. It does not ask you the image quality question either: it applies the one the journal has recorded, otherwise the default settings, and tells you so.

## How it works

1. **The checks before starting**: Claude checks that an access to the workshop is registered (otherwise it sends you to `/start-hyperbd` and stops), that the graphic bible exists, that there is a validated scene, and that every character and every setting the scene shows has its starred reference images and its reminder text (its description in a few precise words). If something is missing, it does not start: it tells you what, and sends you to `/bd-da`, `/bd-scenario`, `/bd-perso` or `/bd-decors`.
2. **The layout**: this is where it is settled for the first time. The test page proves that everything holds on a real scene: a layout choice shows there as an image, at the moment when changing it costs the least. If the graphic bible has already settled it, it prevails. If it says "à trancher" (to be decided), Claude settles it with you before composing the layout template (the panels per page, what allows a full page, what must not repeat, the room reserved for the lettering, the signature layout effect), writes it in the graphic bible, without touching the rest, and records it in the journal.
3. **The page**: Claude creates a real page in your project, attached to the scene. It writes its double-page layout (the place and size of each panel, its characters, its setting) and a short script of 4 to 6 panels. The test is about the making, not the writing.
4. **The image quality**: if this is the first generation of the project, Claude tells you the settings and asks whether they suit you, then records it in the journal. By default, the panels are in medium quality and the full page in high definition. A cost is always announced before it is spent. In guided mode, Claude announces the estimate and waits for your yes before the first paid generation; in automatic mode, it announces it and carries on (no budget is asked for here: there is only one page).
5. **The generation**: as in production, from the panels to the page. Each panel is drawn on its own and kept, then the full page is generated from its panels.
6. **The review**: a judge examines the image, with the requested script as its reference: what is at stake here is fidelity to the script.
7. **Your decision**: Claude shows you the image. If you accept it, the image is validated first. Only then comes the lettering: it is born from the script. Before placing the bubbles, Claude settles with you what the graphic bible still says "à trancher" for the lettering (the treatment of the narration boxes, and that of shouts and sound effects) and writes it there. The bubbles are put in place the way `/bd-lettrage` does it, then it is validated in turn: in guided mode, Claude shows you the lettered page and waits for your yes before validating it.
8. **The summary**: the real cost, broken down (the panels, the page), and the estimate for the whole album. Claude records in the journal what was proven and what remains fragile, then tells you what comes next: the voices (`/bd-voix`), then the album pilot (`/bd-album`).

If the test page fails, the step has not failed: that is exactly what it is for. Claude tells you what broke, and where: the art direction, a variant, the script, the layout, or the production chain. If the trial shows that a layout or lettering choice does not work, it is corrected here, in the graphic bible, before the album.

If the image provider refuses a generation, Claude applies the harness's common rule for refusals.

## What it creates for you

- A real page in your project, attached to its scene, with its layout and its short script
- The images of its panels and the image of the full page
- If you accept the page: its image validated, then its lettering born from the script, put in place and validated
- In the graphic bible: the layout, the treatment of the narration boxes, and that of shouts and sound effects, if they were still to be decided there
- In the journal: what was proven, what remains fragile, and the image quality chosen if this was the first generation of the project
- The real cost of the page and an estimate for the whole album

What is not done: the voice bible (`/bd-voix`) and the production of the album (`/bd-album`). Reference images missing for a character or a setting are not created here.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer, and an image key configured in the workshop
- A signed-off script, with at least one validated scene
- A graphic bible
- For every character and every setting the scene shows: the variant with its starred reference images and its reminder text

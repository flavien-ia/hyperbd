# /bd-decors

Sets the places of your album: proposed in the world, where you keep or discard them, then drawn according to the art direction.

## When to use it

At two moments, with the same command. You can also say "the settings" or "the places".

- After the art direction, before the scenario: for the places of the world, the ones the bible names (the city, the central place).
- At the end of the scenario: for the places that the scenes brought to life (a place that comes back without having its setting), and for the motifs that must stay identical from one panel to the next (an object, a sign, a vehicle).

Why two passes: you cannot know before the scenario that a hospital corridor will come back in four scenes, and drawing in advance settings that will not be used costs money.

It only proposes and draws what is missing. Without a graphic bible, it stops and sends you to `/bd-da`.

## How it works

Claude shows progress as a short checklist, and always announces a cost before spending it.

1. **The starting point**: Claude rereads the bible, the graphic bible, the settings and the proposals of the world, the scenes and their places, and what has already been spent. Then it draws up the list of what is missing.
   - First pass (no scene yet): the places the bible names and where the story will necessarily go. Three to six, no more.
   - Second pass (the story exists): for each place that comes back in two scenes or more, does it have its setting in the world, with references? And the motifs that must stay identical.

   A place that is used only once is not fixed: the panel will describe it.
2. **The proposals**: for each place, a short sheet (what it is in the story, what is at stake there, what it says about the world) and a visual description of three or four features (materials, light, scale). A motif is proposed as an object. You keep or discard in the world, "Décors" (Settings) tab (or "Objets", Objects). In the second pass, Claude links the scenes to the kept setting: that is what will send it as a reference. When the story shows the same place in another state (day and night, a season, before or after an event), Claude declares a variant of that place, like the variant of a character. The starting variant is born with the place, it is not declared.
3. **The list to draw**: Claude shows you the list of kept places and motifs, the number of images and the estimated cost, has you validate it and waits for your yes before the first paid generation.
4. **The drawing**: it follows the same path as yours in the workshop.
   - For a place: the first view, which you validate, then the location sheet derived from that view (wide shot, reverse shot, detail of material), in the light of the art direction.
   - For a motif: a single sharp image, on a neutral background, with no sheet. It will serve as a reference, not as an illustration.

   The images arrive in the screen of the step, and the prompt used is the same as the one you see in that screen.
5. **Claude's look**: it looks at each try, writes its verdict on it and discards by itself an image it clearly rejects.
6. **Your selection**: you judge in the creation workshop. The sheet of the place (or of the object) in the world opens the current step, where you validate or discard. You can also ask Claude to validate for you.
7. **The reminder text**: Claude then writes the reminder text of the place or the motif. A recurring setting is fixed like a character (a sheet, references, a reminder text), and this text matters as much as the image.
8. **The summary**: the kept places, what was drawn, the actual cost. Claude announces what comes next: after the first pass, the story (`/bd-scenario`); after the second, the test page (`/bd-planche-test`).

You can name the project when launching the command, and add two options:

- `--auto`: Claude does not wait for your answers. For the proposals, it decides, and writes it in the journal. For the images, it validates, with no question for each image: the budget you give at launch counts as agreement and cap.
- `--budget` followed by an amount in dollars: a spending cap, which is never exceeded, even by one image. If the estimate exceeds it, Claude tells you before starting. It is mandatory with `--auto`: without it, Claude stops and asks you for it.

## What it creates for you

- In the world, "Décors" tab: each kept place, with its sheet and its description
- In the world, "Objets" tab: each kept motif
- For each drawn place: its validated first view, its location sheet and its reminder text
- For each drawn motif: its reference image and its reminder text
- In the second pass, the scenes linked to their setting

Three starred images at most per place or per object.

What is not done:

- A proposal is never drawn: only what you kept
- A place that does not come back is not fixed
- Nothing is placed in the Scenario view: a place lives in the world

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- The graphic bible, set with `/bd-da` (without it, the skill stops)
- An image key configured in the workshop
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

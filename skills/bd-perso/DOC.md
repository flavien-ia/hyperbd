# /bd-perso

Sets the characters of your album from start to finish: the cast written then proposed in the world, where you keep or discard each one, and after that the drawing of the kept characters only.

## When to use it

After the art direction, when you want to know who tells this story. You can also say "the characters", "who tells this story" or "draw the characters". `/bd-univers` chains it on its own.

You can run it again as often as you like: it only proposes and draws what is missing. So it also serves after the scenario, for the characters and the variants that the scenes brought to life.

Depending on what already exists:

- If there is no bible, Claude sends you to `/bd-bible`: a cast without a world has no forces to embody.
- If there is no graphic bible, the cast can be written, but not drawn. Claude tells you so, writes and proposes the cast, and postpones the drawing until after `/bd-da`.
- If the world already has characters (a sequel, a copied world), they are not created again: Claude reads their sheet, starts from them and only proposes the ones that are missing.
- If proposals are still waiting for your decision, Claude starts by having you settle them.

## How it works

Claude shows progress as a short checklist. Everything happens in the world, Characters tab: that is where you see Claude's proposals (dotted outline, "Proposé par Claude", Proposed by Claude), read their sheet, keep or discard them. The world also opens from the project, without leaving it ("Personnages", Characters, button of the libraries bar).

1. **The starting point**: Claude rereads the brief, the bible, the graphic bible, the characters and the proposals of the world, the scenes if there are any already (and who plays in them), and what has already been spent.
2. **The forces**: Claude does not start from "I need a hero", but from the forces that must clash for the story to say what it has to say. The bible named them; for each one, it looks for who embodies it. It aims for few characters: an ensemble story holds on five or six figures you recognise.
3. **The sheets**: one sheet per main character. It is the one the scenario will read; it lives in the world, on the character's page ("Fiche", Sheet, button next to the name). It says:
   - their status in the story (protagonist, opposing force, witness);
   - their full name, and the everyday first name that will be used in the speech bubbles;
   - their origin and their age;
   - their appearance, in three or four features that can be redrawn from memory;
   - what they do in the world;
   - what they want and what they need;
   - what they pay in the course of the story;
   - their ties and tensions with the others, one line per person (debt, secret, rivalry, conflicting loyalty);
   - their way of speaking, with a sample line;
   - what becomes of them afterwards, if there is a sequel.

   A secondary character gets a short sheet (who they are, their role in the story, their appearance), not the ten-point sheet.
4. **The resemblance check**: for each main character, Claude looks for who they resemble in comics, animation and popular culture (through a web search when one is available). If a strong resemblance appears, it corrects one or two features of the sheet before proposing the character to you.
5. **The proposals**: each character arrives in the world as a proposal, with their name (the one of the speech bubbles), their sheet, a description of three or four features (it goes with every image generation in which the character plays) and their bubble colour. The bubble colours can be told apart from one another, including by a reader who has trouble telling colours apart. Claude tells you where to look and asks you to decide: by answering it, or with a click (Retenir to keep, Écarter to discard). A proposal is used nowhere until it is kept. What you correct in a sheet is rewritten there.
6. **The variants**: a variant is a costume, an age, a wound. It is what is cast on a page, not the character in general. The main variant is born with the character: the workshop creates it automatically ("Par défaut", Default). Only the extra variants (another costume, another age) are declared, once the character is kept, when a scene needs them.
7. **The review**: the sheets are judged on their embodiment (people, or mouthpieces?) and their coherence (do they contradict each other, do they contradict the bible?), then corrected, in three passes at most. Beyond that, Claude delivers the best version, with the honest verdict and what is blocking.
8. **The list to draw**: drawing only happens with a graphic bible, and only for the kept characters. Before the scenario, Claude draws the main variant of the main characters; after it, the variants that the scenes cast and that have no references yet. It shows you the list before starting, with the number of images and the estimated cost, has you validate it and waits for your yes before the first paid generation: this is where you cut, not afterwards.
9. **The drawing**: it is done in two stages per variant, as in the workshop.
   - The first image, full length and in portrait format, which you validate.
   - The reference sheet, in landscape format, derived from the validated image: the face in a chest shot, then the character full length from the front, in three-quarter view, in profile and from behind. It is never launched before a first image has been validated.

   One more portrait or pose is then done on request. The images arrive in the screen of the step, before your eyes, and the prompt used is the same as the one you see in that screen ("Voir le prompt envoyé", See the prompt sent): what Claude launches, you can launch again identically.
10. **Claude's look**: it looks at each try (does the silhouette read when small? can the features be said again with words? are the views consistent with one another? is the art direction held?) and writes its verdict in one or two sentences, which you read under the images. It discards by itself an image it clearly rejects.
11. **Your selection**: you judge in the creation workshop of the character. Their sheet in the world opens the current step, where you validate the image that becomes the reference (then the reference sheet), or you discard. The proposals not chosen can be reopened from the dots of the variant. You can also ask Claude to validate for you, in the conversation.
12. **The reminder text**: for each variant, a description of five to ten precise words (the hairstyle, a garment, a colour, a distinctive feature). It is the piece that makes the character hold from one page to the next, and it matters as much as the image.
13. **The summary**: the forces and who embodies them, the three or four main tensions, what was reworked after the resemblance check, who was kept or discarded, what was drawn and what it actually cost. Claude announces what comes next: the places, with `/bd-decors`. If you ran it after the scenario, what comes next is `/bd-planche-test`.

Claude tells you frankly when a character is tied to the others by no tension: they are to be cut or merged. It does not accept an "almost" on a main character, who will come back all through the album. It does not invent a real person: if your project is about people who exist, that is a decision to make with you. And if the image provider refuses a generation (a weapon, a wound, a body), the description is worded differently, because it will go again with every page.

You can name the project when launching the command, and add three options:

- `--auto`: Claude does not wait for your answers. For the proposals, it decides, with the panel of judges, and writes it in the journal. For the images, the judge chooses and Claude validates, with no question for each image: the budget you give at launch counts as agreement and cap.
- `--budget` followed by an amount in dollars: a spending cap, which is never exceeded, even by one image. If the estimate exceeds it, Claude tells you before starting. It is mandatory with `--auto` as soon as drawing starts: without it, Claude stops and asks you for it.
- `--sans-dessin` (without drawing): Claude writes and proposes the cast, without drawing anything.

## What it creates for you

- In the world, Characters tab: each kept character, with their sheet, their description and their bubble colour
- The main variant of each kept character (it is born with them)
- For each drawn variant: its validated first image, its reference sheet and its reminder text (three starred images at most per character or variant)
- In the journal, what took several rounds

What is not done:

- A proposal is never drawn: only what you kept
- A variant that no scene casts is not drawn (except the main one, before the scenario)
- Nothing is placed in the Scenario view: a character lives in the world

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- The world bible (otherwise `/bd-bible`)
- For the drawing: the graphic bible, set with `/bd-da`
- An image key configured in the workshop
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

Drawing is the most expensive step of HyperBD: Claude always announces a cost before spending it.

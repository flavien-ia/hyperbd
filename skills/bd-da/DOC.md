# /bd-da

Sets the art direction of your world with the workshop: a style chosen to hold across the whole album, its reference images, the style of the panels, the font and the graphic bible.

## When to use it

When you want to decide what the album will look like. You can also say "the art direction", "what does it look like" or "the style of the album". It is the second step of the world phase, after the bible (`/bd-bible`) and before the characters (`/bd-perso`): `/bd-univers` chains it on its own.

The art direction comes before the story: it is what makes you want to go on, and the characters will be drawn in its style.

This is the first moment when money is spent: here, real images are generated. Claude always announces a cost before spending it, and waits for your confirmation.

If a graphic bible already exists, Claude does not redo it silently: it shows you what it says and asks whether you want to revise it or start from scratch.

## How it works

Claude shows progress as a short checklist.

1. **The starting point**: Claude rereads the project, the brief, the bible, the story if it already exists, the style already set in the world if there is one, and checks whether your keys are in place. If it has no access to the workshop, it sends you to `/start-hyperbd` and stops. If the image keys are not configured, it tells you and stops: nothing can be generated (`/start-hyperbd` goes through the keys).
2. **The benchmark scene**: all the directions will be generated on the same scene, which is what makes them comparable. If a validated scene already exists (an album taken up again, a sequel) and it brings together at least two characters and a strong place, with a wide shot and a face, it serves as the benchmark. Otherwise, Claude composes a key image from the premise and the bible: the most emblematic moment of the story as it can be guessed, with its figures (described by their role, not yet by a settled face), its place, its light, a wide shot and a face. It writes it in one paragraph and has you validate it. It is written in the journal (the test page will recall it later) and stored in the art direction.
3. **The choice of path**: the art direction is set in the workshop, in the "Direction artistique" (Art direction) tab of the world. Claude offers you three paths, and you choose. The workshop shows no catalogue image: at "D'où pars-tu ?" (Where do you start from?), it opens two doors, and Claude's directions are added to them.
   - Starting from your images ("Partir de mes images", Start from my images), which Claude recommends first: it is the surest path to a style of your own. Your sketches, your drawings, your photos, which you import yourself into the workshop, with a few words if you like. They serve as inspiration (the spirit, not the copy).
   - Composing your style in words ("Composer mon style", Compose my style): for each of the five dimensions (line, colour, light, texture, realism), answers to tick and combine, then the text, which you touch up. The families (clear line, graphic novel, gouache and the others) are only a shortcut there, "Préremplir avec une famille…" (Prefill with a family): they prefill the text, with no image at all. Claude recommends two or three according to your story and tells you why, and you adjust them afterwards.
   - Building with Claude: it offers you 3 to 5 directions tailored to your world, sharply contrasting, saying for each one why it will hold from one image to the next. If you gave it instructions or imported images you like, it draws its directions from them.

   On all three paths, Claude never names an artist or an author to imitate: a style of your own, without plagiarism.
4. **Generating the directions** (if Claude offers some): each direction is generated as a draft, in two images, on the key image. At least two images, because the gap between the two is what tells whether the style holds. Claude tells you the cost and waits for your go-ahead. If you set a budget, it is not exceeded, even by one image. Each direction appears in the gallery of the starting point, in purple, under "Proposées par Claude" (Proposed by Claude), with its first image.
5. **The judging**: each direction is judged on its robustness (will it hold across a whole album?) and its verdict is written on its card, where you read it. Claude tells you plainly, for each direction, what it looks like, where it will break, and its verdict. The directions are also looked at small, at the size of a panel: a style that can no longer be read when small will not hold in an album.
6. **Your choice**: you choose in the workshop. A click on the card of a direction writes the style and takes you to "Essayer et garder" (Try and keep); through one of the two doors, "Continuer" (Continue) takes you there.
7. **Try and keep**: this is where the art direction is made. The style is tried on the key image, a face, a place, an object (varying the subjects is checking that it holds), you keep what you like, and the next tries build on the images kept. You stop at two or three reference images. You do it in the workshop, and Claude can launch tries for you. You are the one who decides which images become the references. There is no palette and no list of forbidden things: it is the way of colouring that holds a style.
8. **Locking**: this is what turns a choice into a rule.
   - The text of the style, in the art direction. Your choice of a card wrote it; if it needs adjusting, it keeps its five lines (Trait, Couleur, Lumière, Matière, Réalisme: line, colour, light, texture, realism).
   - The style of the panels: their edges (black rule, wash edge fading into the white, torn frame, no frame), the gutters (wide, narrow, absent), the relation to the white of the paper. Claude describes it in one or two sentences, from what the images kept show. It is what the panels will follow when a page is made.
   - The graphic bible: the frame, the style of the panels, the colour codes per thread, the motifs, the negatives (what you do not want to see), the font, and what was discarded with its reason. The layout grammar, the treatment of the narration boxes and that of shouts and sound effects are not decided here: their sections stay in the bible, marked "à trancher" (to be decided). The test page (`/bd-planche-test`) will settle them first; otherwise the breakdown (`/bd-dialogues`) for the layout, the lettering (`/bd-lettrage`) for the two treatments. If a graphic bible already existed, it is rewritten, not duplicated, and what it has already settled on these points is kept as it is.
   - The reference images: they are the ones you kept at "Essayer et garder", three at most. Claude rereads each one against the negatives of the graphic bible. If one shows what the bible forbids, it tells you, and you are the one who removes it in the sheet of the art direction: it does not remove it without you.
   - The lettering font: the workshop's catalogue offers about twenty, free of rights, with a preview, and Claude shows them to you. A font of your own is imported in "Mon compte" (My account), "Polices" (Fonts) tab ("Mes polices", My fonts, with the statement of rights). It is a setting of the album: you find it in the Page view, "Lettrage" (Lettering) toggle, "Réglages de l'album" (Album settings) gear. If pages are already lettered, a trial first tells which speech bubbles would change shape. A new volume inherits the font of the previous volume of the world. With `--auto`, Claude keeps the inherited font or the default one, does not change it on its own, and writes it in the journal.
   - The losing directions: they are discarded with their reason, written in the journal, where they are, in the gallery of the starting point. They are discarded on the workbench only if a trial image had been placed there.
9. **The summary**: the direction kept and why, what it carries, where it will break and what will be watched, the font, and the cost actually spent. Claude tells you where everything can be seen (the art direction in the world, the graphic bible in the "Dossier") and announces what comes next: the characters, with `/bd-perso`.

Two safeguards all along. Claude never raises the quality to decide between directions: quality changes the rendering, not the robustness. And it never offers a style "inspired by" a named living author: it describes graphic qualities, not a signature to imitate.

You can name the project when launching the command, and add two options:

- `--auto`: Claude moves on without waiting for your validations. It takes as benchmark the validated scene richest in characters, otherwise the key image, and tells you which. Of the three paths, it takes the third: it offers its directions, without waiting for your choice. It does not ask you a question for each image: the budget you give at launch counts as agreement and cap. To choose the direction, it follows the judge's verdict: a single direction judged sound, that one; several, the most robust one; none, it does another round with a corrected description. Then it keeps the image of the direction as a reference image and writes the style.
- `--budget` followed by an amount in dollars: a spending cap, which is never exceeded, even by one image. It is mandatory with `--auto`: without it, Claude stops and asks you for it.

## What it creates for you

- The art direction of the world, in its "Direction artistique" tab: the text of the style, the key image and your reference images (three at most)
- The style of the panels
- The graphic bible, readable in the "Dossier" of the workshop
- The lettering font of the album
- The discarded directions, with their reason written in the journal

The images of the directions you did not keep are purged after thirty days. The ones you kept live in the art direction.

What is not done:

- The characters are not drawn: that is `/bd-perso`
- No page is produced

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- Your image keys configured in the workshop: without them, nothing can be generated
- Enough to pay for images: this is a step that costs money
- The world bible, written with `/bd-bible`
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

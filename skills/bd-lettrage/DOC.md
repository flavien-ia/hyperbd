# /bd-lettrage

Puts the text on your drawn pages: the bubbles are born from the script once only, are placed, checked, judged on what can be seen, then validated, along with the QR codes to the sources when the album has some.

## When to use it

After the images are produced, when pages are drawn and waiting for their text. You can also ask for it in your own words: "letter the pages", "place the bubbles".

It is the last step before printing, and the only one where a mistake is seen by everyone: a reader does not notice a debatable framing, but always notices a bubble on a face.

The front cover and the back cover are not lettered here: their title, their mentions and their spine are set with `/bd-couverture`.

What you can specify when you launch it:

- **The project**: the album concerned.
- **Some pages only** (`--planches`): the ones you name.
- **A scene** (`--scene`): the pages of that scene.
- **Automatic mode** (`--auto`): even in this mode, no line already lettered is rewritten without your agreement. The proposed corrections wait for you in the final list.

## How it works

1. **The state of each page**: Claude reads it in the workshop. If no access to the workshop is registered, it sends you to `/start-hyperbd` and stops. A page without an image is not handled here (`/bd-planches` produces it). A locked page is not touched. A page without lettering has its lettering born. A page whose bubbles are not validated goes on to placement and judgement. A page already validated is not touched.
2. **The bubbles "to review" first**: when the album's typeface has changed, the workshop flags the bubbles whose shape has moved (the number of lines, the height, the page margin, contact with another bubble). Claude takes these first, page by page: it looks at the page and corrects the place or the width of the bubble, or simply removes the flag when the bubble is fine as it is. If one of them is on a locked page, it points it out to you without touching it.
3. **The birth of the lettering**: the lines come from the script of the page, once only. After that, the lettering is what counts: it is what gets printed, what the Scénario view shows in the scene's sheet, what gets translated. The script of the panels is then only a draft, which is not kept up to date.
4. **Correcting a line, if needed**: a lettered line is rewritten only with your agreement. Once accepted, the correction (a typo, a word, one line too many) is made in the lettering itself, for one page or for a whole scene. The bubbles follow the text: a corrected line keeps its bubble and its place, a removed line takes its bubble with it, an added line gives birth to a bubble at the right edge of the page, and the page then goes back to "to validate". If the album is translated, the correction puts its translations behind: Claude tells you so, and `/bd-traduire` catches them up.
5. **The survey**: the bubbles that have just been born are in the right panel, not yet in the right place. Claude reads the page with a graduated grid and notes, for each line, its panel, the mouth of the speaker (or the edge of the panel the voice comes from if the speaker is out of frame) and the free areas of the panel: a calm background, preferably at the top and on the speaker's side. A face, hands in action, the object the panel shows and the binding are never free areas.
6. **The placement**: each bubble is placed according to this survey, in a free area of its panel, rather towards the top and near the speaker's head. Its width is set for two to four lines, without exceeding 45% of the panel's width, and the text size stays that of the album. The tail is short and points towards the mouth: if the mouth is far away, the bubble is moved closer, the tail is not lengthened. It never crosses a face, another character or another bubble. In a panel, the first line is the highest, or the leftmost at equal height. Claude respects the room the graphic bible reserves for the lettering. The treatment of the narration boxes (plain boxes, blended into the setting, absent; their colour, their position) is settled here, and not at the art direction. So is that of shouts and sound effects, at the same moment: text is never drawn in the image, the lettering places it. If the graphic bible has already settled them (the test page did, or the album is already started), it prevails: nothing is decided again. If it says "à trancher" (to be decided), Claude settles them together with you before placing the first one, then writes them in the graphic bible, without touching the rest, and writes it in the journal.
7. **The check by calculation**: a check says, bubble by bubble, what is mechanically wrong: a bubble that overflows its panel or bites into the binding, two bubbles that overlap, a reversed reading order, a tail that leaves the panel or points into its own bubble, a text too small for printing. Claude corrects until everything is right.
8. **The check by eye**: Claude looks at the lettered page with markers (each tail in front of the right mouth, no bubble on a face), then without markers, as a reader would.
9. **The QR codes to the sources**: in a documentary album, a line that quotes a figure, a study or a fact carries a QR code that leads to the sheet of its source, on the public page of the project. Which line carries which source was recorded in the journal of the scene by `/bd-dialogues`: Claude rereads it before placing a QR code. It places it in a calm area (a wall, a sky, a panel margin), never on a face, on a panel edge, on the binding or very close to the edge of the page. An "i" icon says which line the code refers to, and Claude moves it close to the bubble concerned. All the QR codes of an album have the same size (about 3.2 cm on an A4 page by default): it changes only if you ask, and never below about 2.5 cm, because under that a phone struggles to read it.
10. **The placement judge**: a judge looks at the lettered page: readability in print, reading order, nothing on the faces, the tails, the trim margins. Three possible verdicts.
    - Validate: the page goes on to validation.
    - Adjust: the judge returns corrections bubble by bubble. Claude applies them, renders the page again and submits it to a fresh judge.
    - Redo: the problem is not the placement but the text. A line that is too long is shortened in the lettering, with your agreement. A character who speaks without being in their panel sends you back to the image or to the breakdown (`/bd-planches`, `/bd-dialogues`).

    Three rounds at most. Beyond that, Claude delivers the best version, with the honest verdict and what is blocking.
11. **The validation**: in guided mode, Claude stops at each page before validating its lettering: it shows you the lettered page, you look and you say yes. In automatic mode, the judge's verdict is enough. The texts of the page are then marked "Textes validés" (texts validated). This is what makes the page appear in the preview, in the reading view and in the shared links. Claude writes one journal entry per page: what the judge moved, and what remains debatable.
12. **The recap**: the pages lettered and validated, the ones remaining, the locked pages left as they are, the QR codes placed (and whether the sources page is open), what the judges moved, what remains fragile. Then the announcement of what comes next: the next scene (`/bd-dialogues`), or, once all the scenes are done, the cover (`/bd-couverture`).

**The moments when you are the one who decides.**

- Validating the lettering of a page, in guided mode: Claude stops at each page and waits for your yes.
- Rewriting a line already lettered: always with your agreement.
- Opening the padlock of a page: a locked page refuses any writing, Claude's included. It does not look for a way around, and does not ask you to unlock it for a mere adjustment. If a correction is really needed there, it tells you which one and you are the one who opens the padlock.
- Opening the public page of the sources: it must be open before printing, because a printed QR code that leads to a closed page cannot be fixed afterwards. It is an editorial decision: Claude asks you for it.
- Realigning everything on the script: if the lettering has been edited since its birth (by you in the workshop, or by Claude), it is not rebuilt from the script, which would erase those corrections. This is done only if you expressly ask for it, knowing that you lose your corrections.
- Emptying a lettering: if the script no longer carries any line while the lettering has some, the workshop protects the lettering. Emptying it is a deliberate act, which Claude explains in the conversation and in the journal.

**What Claude does not touch here.** The colours of the bubbles come from the characters and hold for the whole album: if two colours are too close, it tells you and sends you to `/bd-perso`. The typeface is set by the graphic bible and is adjusted in the album (`/bd-da`, or the album's Settings). Page numbers are not put in the lettering: they are an album setting that `/bd-album` handles at the end; Claude only leaves their corner free (bottom, outer side, by default). A placed QR code is not moved like a bubble: if it is in the way, it is the composition of the panel that needs rethinking.

**Resuming.** Launching `/bd-lettrage` again rereads the state of the album in the workshop: this is what makes it possible to resume after any interruption.

## What it creates for you

- The lettering of each page handled: its bubbles, placed in their panels
- The QR codes to the sources and their "i" icon, when the album has sources
- The pages marked "Textes validés", which then appear in the preview, the reading view and the shared links
- One journal entry per page: what the judge moved, what remains debatable
- A final recap, with the line corrections that wait for your agreement

Nothing is generated here: the cost is zero.

What is not done: locked pages and pages already validated do not move, pages without an image wait for `/bd-planches`, the front cover and the back cover are lettered with `/bd-couverture`, page numbers are set with `/bd-album`. Neither the colours of the bubbles nor the typeface are changed.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer
- Pages that have their image, produced by `/bd-planches`
- For the QR codes: sources recorded in the workshop for the project

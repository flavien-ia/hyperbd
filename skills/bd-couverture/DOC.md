# /bd-couverture

Makes the front cover and the back cover of your album, as separate pages or as a flat cover for a hardcover album: three poster concepts judged at thumbnail size, the page produced, then the title, the spine and the mentions set in the lettering.

## When to use it

When the album has its art direction and its characters drawn, and you want its front cover, its back cover, or both. You can also ask for it in your own words: "the cover", "the back cover", "the album's poster".

A cover is not a page of the story. It does not tell, it promises: in one second, at the size of a thumbnail, it has to say the genre, the tone, and make people want to open the book. So it is judged small, and its title is never drawn in the image: it is set afterwards, in the album's typeface, where the image has left room for it.

What you can specify when you launch it:

- **The project**: the album concerned.
- **The back cover only** (`--quatrieme-seule`): once the starting checks are done, Claude goes straight to the back cover, without redoing the front cover. On a flat cover, the back cover is already in the image: only its text remains to be set.
- **The budget** (`--budget`): in dollars, a spending ceiling, not an estimate. It is not exceeded, not even by one image; reaching it stops the work and returns the summary of what was done. In automatic mode, it stands as your agreement and as the ceiling: Claude does not ask you a question at each image.
- **Automatic mode** (`--auto`): Claude chooses by itself, from the judge's verdicts, at the moments when it would ask you to decide. In this mode, the budget is mandatory.

## How it works

1. **The checks before starting**: an access to the workshop is registered (otherwise Claude sends you to `/start-hyperbd` and stops); the graphic bible exists and the style is locked (otherwise `/bd-da`); the hero, or the figures the cover will show, has its variants drawn and its starred reference images (otherwise `/bd-perso`); the budget is known. In guided mode, Claude announces the estimated cost and waits for your yes before the first paid generation. If a condition is missing, it stops and tells you which.
2. **The form of the cover**: it depends on the binding, which the brief gives.
   - Hardcover album: a flat cover, that is the back cover (on the left), the spine (a narrow band in the middle, at its true width) and the front cover (on the right), in one piece, as the printer expects it. The width of the spine depends on the number of pages and on the paper: the printer gives it. Without it, the workshop starts from 12 mm (a hardcover album of about sixty pages), and it is corrected once the printer has given it.
   - Softcover album, or nothing decided: two separate pages, the front cover always first and the back cover always last, each in A4 portrait. If the printer still asks for a flat cover for a softcover, it is the same one, without a turn-in.

   If the brief says nothing, Claude asks you in guided mode. In automatic mode, it takes two separate pages and tells you so.
3. **If a front cover or a back cover already exists**: Claude does not redo it silently. It tells you what it is and asks whether the point is to rework it (regenerating on the same page) or to start from scratch (the old one goes to the bin and a new one is created: the workshop accepts only one).
4. **The promise**: Claude reads the bible and the pitch of the album, then writes in five lines what the cover promises: who the album is for, what it is (its genre, its tone), what the cover must make people feel. Three choices are settled, with you in guided mode: the title as it will be printed (the working title of the project, unless decided otherwise), the author line, and the figure (the hero in a precise variant, or a figure of the world if the album has no single hero). A concept that does not serve this promise is set aside, even if it is beautiful.
5. **Three poster concepts**: frankly contrasted, because a cover is chosen between intentions, not between nuances. A figure (the hero in close-up, a look, a posture), a situation (the hero in their world, a readable tension), a sign (an object, a motif, a shape that condenses the album). Each concept is about the front cover, even for a flat cover, and keeps a calm area in the upper third for the title, with no text at all in the image. Before launching, Claude announces the number of images, the estimated cost and the total. The concepts are generated small and in low quality, in the workshop's laboratory (its trial images, outside any page): an intention is being judged, not a finish.
6. **The judgement at thumbnail size**: a cover judge looks at each concept blind, at the size of a thumbnail: the hook, the promise, the room for the title. Claude reports to you, for each one, what the judge saw at thumbnail size, what the concept promises, where the title will go, and its verdict.
7. **The choice**: in guided mode, Claude shows you the three images and the verdicts, reminds you that the criterion that counts is the thumbnail, and lets you decide. You can choose a concept against the judge's opinion: that is legitimate, and it is recorded as such. In automatic mode, it takes the concept the judge retains with the best score (on a tie, the best hook); if the judge retains none, it takes the best of those to rework, applies the requested correction and makes one more image before choosing. The choice and its reason go to the journal, and so do the discarded concepts, with theirs.
8. **The cover page**: Claude creates the page (only one: if it already exists, it reuses it). For a hardcover album, it turns it into a flat cover and sets its spine, which can be corrected at any time until printing. It writes into it the description of the chosen concept, with the variant of the figure, the main art direction, and a setting if the concept shows one. A cover without panels is the rule; panels are added only if the composition calls for them (a medallion, an inset image). Then the full page is generated in final quality: high by default, or the one you chose.
9. **The review**: the cover judge examines the page, against the sheets of the figure and the reference images of the art direction. If it retains it, it is validated. If it asks for a correction, Claude retouches the area concerned when it is localised (a face, a hand), otherwise it relaunches with the correction; three rounds at most, the cost shown at each round. If it discards it, Claude starts again from the description, never from an "almost".
10. **The title, the spine and the mentions**: they are set in the lettering, on top of the image, and can be changed without regenerating anything. The title goes in the calm area the image has kept, in the album's typeface or in the one the graphic bible names for the title; the author line goes at the bottom. The place of the title is a cover choice: if the graphic bible has settled the room reserved for the lettering, the cover respects it; if it is still "à trancher" (to be decided), the cover reserves the place of its title itself, without writing anything in the layout section of the bible. On a flat cover, the title and the author are set on the front cover, and the spine title is rotated to read from bottom to top, the French way (the English convention is possible); it stays within the spine, and nothing is set across a fold. Claude then renders the lettered page and looks at it: is the title readable at a quarter of its size? Does it cover a face? Does the spine title fit in the spine? If not, it corrects. In case of doubt, a last pass by the judge settles it.
11. **The back cover**: it is a calm image (the world of the album, a motif, a figure seen from behind, a detail), never a second cover, and its lower half stays plain to receive the text. Claude writes the back cover text: the pitch of the album if there is one, otherwise three to five lines that make people want to read without telling the ending. It has it reread by a dramaturgy judge if you ask, or in automatic mode.
    - Flat cover: the back cover is already in the image (the left half, more sober). Its text is set in a caption box, centred on the back cover. Nothing more to generate.
    - Separate pages: a single concept, without going through the laboratory. The page is created, written, generated, reviewed by the judge and validated, then its text is set in a caption box (a box, readable on any background).

    The mentions (publisher, collection, price or barcode) are set on the back cover if you give them, for a flat cover as for separate pages; otherwise nothing: Claude does not invent a legal mention.
12. **The recap**: the form (separate pages or flat, and the width of the spine), the chosen concept and why, what the cover promises, the title and its place, the back cover and its text, what remains fragile (a face to watch when enlarging, a busy background under the title, a spine to confirm with the printer), and the real cost spent. A journal entry, then the announcement of what comes next: the enlargement and the export of the album, where the front cover opens and the back cover closes by themselves (see the end of `/bd-album`).

**The cases where Claude stops for you.** To turn a cover into a flat cover, the album must no longer have a separate back cover: the workshop refuses otherwise. In guided mode, Claude asks you before putting it in the bin; in automatic mode, it does not throw it away, it stops and tells you. And if the budget stops the work along the way, it gives you an honest summary, with what is blocking.

**What the cover never does.** No text is drawn in the image: not the title, not the author, not the spine title, not a logo, not a fake barcode. No resemblance to a real person, and no style "in the manner of" a named living author. The frame of the graphic bible applies to the cover as to any page.

**When the image provider refuses.** Claude rewords, aiming at the named reason, never relaunches the same request, and stops cleanly when the issue is credit or a key.

## What it creates for you

- The front cover page of the album, with its image validated
- The back cover: a separate page with its image validated, or the left half of the flat cover
- For a hardcover album: the flat cover (back cover, spine, front cover), with the width of its spine
- The lettering of these pages: the title, the author line, the spine title, the back cover text, and the mentions you gave
- The three trial concepts, in the workshop's laboratory
- In the journal: the chosen concept and its reason, the discarded concepts and theirs, and the summary
- The real cost spent

What is not done: the enlargement, the export and the print master, which come at the end of `/bd-album`. At that point, a flat cover comes out in its own file, with its turn-in (the part folded over the board), 15 mm by default or another width if the printer asks for it, extended by mirroring or, with a Bria key, generated. The width of the spine remains to be confirmed with the printer before printing: a wrong spine shifts the front cover and the back cover at the fold.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer, and an image key configured in the workshop
- A graphic bible, with the style locked (`/bd-da`)
- The hero, or the figures the cover will show, with its variants drawn and its starred reference images (`/bd-perso`)
- A budget: your agreement on the estimated cost in guided mode, a mandatory ceiling in automatic mode
- For a hardcover album: the width of the spine, given by the printer (failing that, 12 mm in the meantime)

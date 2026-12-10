# /bd-album

Pilots the production of the whole album, scene after scene and in story order (dialogues, pages, lettering), then the proofreading, the cover and the final summary, under one overall budget, before preparing, with your agreement, what goes to the reader and to the printer.

## When to use it

After the test page, when you want to run the whole album. You can also ask for it in your own words: "produce the album", "run everything", "make the whole comic".

The other production commands work one scene at a time; this one chains them over the whole album. It invents nothing: it calls, in story order, what each of them knows how to do, it holds the budget, it stops at the points where you have to sign off, and it knows how to resume.

It takes everything that comes before as done: the brief, the universe, the characters, the script, the art direction, the characters and settings drawn, the test page validated, and the voice bible. If one is missing, it sends you to the command concerned and stops: producing an album without a test page means discovering a production defect sixty times.

Three ways to run it:

- **Guided mode** (the default): Claude stops at every scene. You look in the workshop and say "next".
- **Automatic mode** (`--auto`): Claude stops only at the three sign-offs (the production plan, the first scene produced, the album proofread). The budget is mandatory.
- **Fully automatic mode** (`--full-auto`): Claude never stops: you give a script, you come back to an album. The budget is mandatory. The plan, the first scene and the proofreading report are still written in the journal, so that you can check them afterwards.

What you can also specify:

- **The project**: the album concerned.
- **The budget** (`--budget`): in dollars, for the whole album. It is a ceiling. In automatic mode and in fully automatic mode, it stands as your agreement and as the ceiling: Claude does not ask you a question at each image, and never exceeds it. In guided mode, Claude asks you for it if it is not given, then announces the estimate of the plan and waits for your yes before the first paid generation.
- **The starting scene** (`--depuis`): you name it by its name or its identifier. The plan starts at this scene, the earlier ones are taken as done, and Claude tells you so.
- **Without the cover** (`--sans-couverture`): the step of the front cover and the back cover is skipped.

## How it works

1. **The checks before starting**: Claude reads the state of the album in the workshop (if no access is registered, it sends you to `/start-hyperbd` and stops), then checks that a validated test page exists (image validated and lettering validated; otherwise `/bd-planche-test`), that the voice bible and the graphic bible exist (otherwise `/bd-voix`, `/bd-da`), that the budget is given, and that your keys for drawing and for storing the images are there (OpenAI and R2): without them, nothing gets drawn. If something is missing, it stops dead and tells you why.
2. **The production plan, first sign-off**: without spending anything, Claude puts together the list of validated scenes in story order, each with its page budget and its state (broken down or not, pages produced or not, lettering done or not); the image quality (the one the journal has recorded, or by default the panels in medium quality and the full page in high definition; if it has never been set, it asks you the question here, because it is what makes the price); the total number of pages to produce and the estimated cost, with a margin for redos. If the estimate exceeds the budget, it tells you right away and offers to reduce the number of scenes, lower the quality or raise the budget: an album known not to fit its budget is not started. The plan is written in the journal. In guided mode and in automatic mode, Claude shows it to you and waits for your sign-off.
3. **Scene after scene**: for each scene of the plan, in order, three stages. A stage already done is skipped, a stage half done resumes where it was.
   - The dialogues (free): if the scene does not have its pages yet, it is broken down into pages and panels with its dialogues, the way `/bd-dialogues` does it. This is where what the image will show, and what it will leave to be guessed, is chosen.
   - The pages (paid): they are produced the way `/bd-planches` does it, with the album's remaining budget as the ceiling: drawn, reviewed by a judge, reworked, validated, and their lettering is born.
   - The lettering (free): the bubbles are placed, judged and validated, the way `/bd-lettrage` does it.
4. **The end of each scene**: one line ticked, the cost of the scene and the running total of the album, a journal entry (what the judges moved, what remains fragile). The budget is shown at every scene: spent, remaining, estimated for what follows.
5. **The first scene produced, second sign-off**: in guided mode and in automatic mode, Claude shows you the scene in the workshop, its real costs and what this first pass taught (the average cost per page readjusts the estimate), then waits. This is the validation of the whole chain before the rest is rolled out. For the following scenes, it waits for your "next" in guided mode, and carries on alone in automatic mode.
6. **The proofreading of the album, third sign-off**: once all the scenes are done, before the cover. First an audit, the way `/bd-audit` does it: the album gone through in batches (dates, names, mechanics, arcs, callbacks, sources). Then an overall read-through: a judge looks at all the lettered pages in order and looks for one thing only, drift. Has a character changed face between chapter 1 and chapter 4? Has the palette slipped? It is the only moment when someone sees the album as a whole. Finally the report: the corrections of the audit (made in the lettering, or left as a list for locked pages), the pages to redo, the pages left without an image, the real cost. In guided mode and in automatic mode, Claude shows you the report and waits for your sign-off; you can ask for a given page to be redone before going further. In fully automatic mode, it redoes the pages the read-through judges to have drifted, within the budget, and carries on.
7. **The front cover and the back cover**: unless you asked to skip it, they are made the way `/bd-couverture` does it: the concept, the page (or the flat cover if the album is a hardcover), the title, the spine and the back cover. The album then has a first and a last page, which the exports pick up by themselves.
8. **The final summary**: the summary, without rounding: the pages produced, validated, lettered; the ones left without an image and why; the scenes redone and the number of rounds they needed; the real cost against the budget; what the proofreading moved; what remains fragile for printing (a face, a palette). A last journal entry.
9. **Towards the reader and the printer**: what remains to be done between a produced album and a printed album. In guided mode and in automatic mode, Claude offers you each action and does it with your agreement.
   - Page numbers: they are an album setting, which the workshop calculates from the place of each page. Many albums do not print any: it is an editorial choice, settled by the graphic bible or by you. If yes, they are turned on, the pages that carry none are hidden (a full-page image, a chapter opening), and Claude asks you to look at two pages in the workshop.
   - A frozen version: V1 will not move any more. It is the one sent for proofreading, while the album goes on living. If a reading link exists, it now points to this version.
   - The pre-press check (free): what the master will contain, page by page, what is missing (an image, validated texts, the resolution at the format), and the quote for the two paid steps.
   - The colour grading (optional): the colours of the album as they go to the printer, and the printer's colour profile. It is set in the workshop, not from Claude: if the printer gave you a profile, that is where you upload it. Without colour grading, the image comes out as it is, converted with the workshop's profile.
   - The assembly: a proof PDF, in screen colours (RGB), at the trimmed format, without bleed. It is the one to reread before paying for anything.
   - The enlargement (Topaz credits, outside the image budget): the pages that do not reach 300 dpi at their format are brought up to it. Claude gives the price first, and launches only with your explicit agreement.
   - The bleed, then the master: the bleed adds material around each page, so that nothing is lost at the cut. It is done by mirroring, free and by default; or it is generated by Bria, about $0.04 per page, if there is a Bria key in Mon compte, and in that case it is priced and confirmed like the enlargement. The master then comes out: A4 with 3 mm of bleed, crop marks and print colours (CMYK) by default. A flat cover comes out in its own file, with a 15 mm turn-in (another width at the printer's request). Claude gives you the address of the master and, separately, that of the cover: the workshop deletes these files fourteen days after they were made.

   In fully automatic mode, Claude does the first two actions (page numbers only if the graphic bible says so) and the assembly, and prices the rest: neither Topaz nor Bria is spent without your explicit agreement.

In the workshop, the master window opens from the Aperçu view (download menu, "Le master d'impression") and has five tabs: Planches, Chromie, Agrandissement, Fond perdu, Master. The proof PDF is requested from Claude, or through "Le tout en PDF" in the same menu. Only a part of the album can be produced, by its pages (for example the cover and pages 1 to 8).

**When a page does not come out.**

- A safety refusal from the image provider: after the planned rewordings, if the page is still without an image, it is noted "to be done another way" and the album carries on. One page does not block the album, but it blocks its export, and the summary will say so.
- Credit used up, a billing ceiling reached or a refused key: the album stops here, cleanly, with the summary, the journal and what to do to resume. It is not a failure: `/bd-album` will resume by itself at the right scene once the cause is removed.
- A rate limit or another error that persists: Claude moves on to the next scene and notes it.

**The budget is a ceiling.** Reaching it stops production, in the middle of a scene if need be: honest summary, journal, and the album will resume there when the budget is reopened. If the album is not complete (budget reached, stop for credit, pages to be done another way), Claude tells you so as such: album interrupted at a given scene, with what is blocking and the command that resumes.

**Resuming.** Launching `/bd-album` again on a project in progress does not ask you again for anything that can be read in the workshop: the plan is rebuilt from the scenes, the pages and the journal; finished scenes are skipped; the first incomplete scene resumes at the stage it is missing. Your sign-offs already given are in the journal and are not asked for again, unless the plan has changed (a scene added, a budget reopened): then Claude tells you and you sign the plan again.

## What it creates for you

- The production plan, written in the journal
- For each validated scene of the story: its breakdown into pages and panels with its dialogues, its pages drawn and validated, its lettering placed and validated
- The proofreading report of the album: the audit and the overall read-through
- The front cover and the back cover, unless you asked to skip them
- The final summary: pages, redos, real cost against the budget, what remains fragile
- In the journal: the plan, each scene, each stop, each sign-off, the proofreading report
- With your agreement: page numbers, a frozen version of the album, the pre-press check, the proof PDF, the enlargement, the bleed and the print master (with, for a flat cover, its separate file)

What is not done:

- A page the image provider refused to the end stays without an image, noted "to be done another way": it has to be made differently (a page imported by hand, for example), and it blocks the export as long as it is missing.
- Corrections that touch a locked page stay in a list.
- The colour grading is set in the workshop, not from Claude.
- The enlargement and the generated bleed are never launched without your explicit agreement.
- The master files are not kept: the workshop deletes them fourteen days after they were made.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer, and an image key configured in the workshop: the keys for drawing and for storing the images (OpenAI and R2)
- Everything that comes before production: the brief, the universe, the characters, the script with its validated scenes, the art direction and its graphic bible, the characters and settings drawn
- A validated test page, image and lettering (`/bd-planche-test`)
- The voice bible (`/bd-voix`)
- A budget in dollars for the whole album, mandatory in automatic mode and in fully automatic mode
- For printing only: Topaz credits for the enlargement, and a Bria key in Mon compte if you want a generated bleed rather than a mirrored one

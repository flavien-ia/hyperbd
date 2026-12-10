# /bd-audit

Goes through your whole album, in batches reread in parallel, to find what no longer holds (dates, names, rules of the world, arcs, callbacks, fidelity to the sources), correct it in the workshop and record what was corrected.

## When to use it

At any time. It is recommended before the test page and before any production. You can also ask for it in your own words: "check everything", "does it hold up".

A long story contradicts itself without anyone noticing: the author remembers what they meant to write, not what they wrote. A reader only has the text, and counts the years.

What you can specify when you launch it:

- **The project**: the album concerned.
- **Automatic mode** (`--auto`): Claude applies the factual, unambiguous corrections itself, and leaves everything else as a list.

## How it works

1. **The material**: if no access to the workshop is registered, Claude sends you to `/start-hyperbd` and stops. Otherwise, it gathers the story (the chapters, the scenes and their links), the pages, the documents of the project (the brief, the bible, the graphic bible, the voice bible), the universe (the characters, their variants, the settings), the journal and the sources if there are any. For a scene already broken down, the text reread is the one lettered on its pages, the one that gets printed, and not the script of the panels, which was only the draft of the breakdown. The journal is the most important piece: it carries your rulings. An "inconsistency" that a decision in the journal explains is not one.
2. **The split into batches**: one batch per chapter, plus one batch for the appendices (the bibles, the universe, the sources). The batches do not overlap, and each one also receives the bibles and the journal in full, which serve as the reference.
3. **The parallel reread**: each batch is given to a reviewer who sees only its batch. All of them look for the same things: five always, a sixth if the project has sources.
   - Dates and ages: do the stated durations add up? Is a character the age they should be, given the time skips? Is a dated event compatible with what is said about it elsewhere?
   - Names and spellings: are the same place, the same person, the same organisation written the same way everywhere? It is the most frequent case, and the most visible when reading.
   - Mechanics and their costs: if the world has rules (a technology, a power, an economy, a constraint), are they applied the same way everywhere? A rule that costs something the first time and nothing the second destroys the tension in hindsight.
   - Arcs: does each main character end somewhere other than where they started? Is the change shown somewhere, or only stated at the end?
   - Callbacks: something is set up and will never be used again, or something is called upon as if we knew it, with nothing having prepared it.
   - Fidelity to the sources, only if the project has some: is what the album states supported by what the sources say? Statements without a source are flagged, as are sources whose point the album stretches.

   Each reviewer returns a precise list: the exact point (the scene, the document, the entry), the type of problem, its severity (blocking, to correct, to watch) and what it proposes.
4. **The consolidation**: Claude removes the duplicates (an inconsistency is by nature in two places), sets aside what the journal explains, sorts by severity then by cost of correction, and shows you what blocks, what gets corrected and what gets watched.
5. **The corrections**: in guided mode, Claude proposes them to you one by one, grouped by kind. In automatic mode, it applies what is factual and unambiguous (spellings, dates that follow from a calculation) in the bibles, the sheets, the story and the scripts not yet lettered, and leaves everything else as a list. When a correction touches a fact that lives in several places (a name, a date, a rule), it corrects everywhere and notes the list of places.
6. **The record in the journal**: what was audited, what was found, what was corrected, and a line "Propagé :" (propagated) listing all the places touched by the same correction. This is what keeps a later audit from rediscovering half the work.
7. **The recap**: how many batches, what was blocking, what was corrected, what remains open and why. If nothing blocks, the audit is passed; otherwise Claude gives you the list of what blocks, with no wrapping.

**What Claude does not correct without you.**

- A line already lettered is rewritten only at your request, even in automatic mode: Claude proposes the exact correction to you, and it stays in the list. Once you have accepted it, it is made in the lettering, and the corrected line keeps its bubble and its place.
- A locked page is not corrected from the audit: its padlock protects a finished page. Claude puts it in the list with the exact correction to make, and tells you that the padlock must be opened first, in the Lettrage view of the workshop.
- A fact is never corrected without a source: the bible settles it. If the bible is silent, it is an author's decision: Claude flags it to you, it does not take it.
- The style is not redone: an audit flags and corrects facts. If a scene is badly written, that is another job.

If the album is translated, correcting the source text puts its translations behind: Claude flags it to you, and `/bd-traduire` catches them up.

An audit that finds nothing is suspicious, and Claude tells you so: either the album is really clean, or the split into batches was too coarse. And severity is not frequency: a single wrong date can break a chapter, while twenty spelling variations irritate without breaking anything.

## What it creates for you

- The consolidated list of what does not hold, sorted: what blocks, what gets corrected, what gets watched
- The corrections applied in the workshop: in the bibles, the sheets, the story and the scripts not yet lettered, everywhere the corrected fact appears
- The list of what remains open and why, including the corrections of lettered lines and of locked pages that wait for your decision
- A journal entry: what was audited, found, corrected, and the "Propagé :" line

What is not done: no lettered line is rewritten without your request, no locked page is modified, no fact is settled for you when the bible is silent, and the style is not touched.

## Prerequisites

- A registered access to the workshop (`/start-hyperbd`)
- Node.js installed on your computer
- No earlier step is required: the audit can be launched at any time

# /bd-status

Reviews a comic book in progress in the workshop: where the album stands page by page, its languages and its versions, what it has cost so far, and what is left to do.

## When to use it

When you want to know where you stand, what the album has cost, or before picking up work again after a break. You can also say "where are we", "review the album" or "how much has it cost".

You can name the project when you run it, by its title or by the name that appears in its address. With no name, if you have only one project, that is the one; if you have several, Claude asks you which one, listing them by title.

## How it works

1. **Is the workshop linked?** Claude checks that it has access to your workshop. If not, it tells you so and sends you to `/start-hyperbd`. It does not go on without this link.

2. **The project**: no project, Claude tells you so, sends you to `/new-bd`, which creates one, and stops there. A single project, that is the one, with no question. Several and you named one: the one whose title or address name matches. Several and you gave nothing: Claude asks you which one.

3. **The start of the path**: before the first page, the album has nothing to show, and what Claude tells you is how far the path has come. It looks at whether there is a brief, a bible, a graphic bible, a main art direction, retained characters, scenes, and how many are validated. Then it names the next step, only one:
   - no brief: `/bd-brief`;
   - no bible, art direction, characters or places: `/bd-univers`, which resumes at the missing step;
   - no validated scene: `/bd-scenario`;
   - validated scenes with no page: `/bd-planche-test` as long as no test page is validated, then `/bd-album`, which requires that test page.

4. **The album and its costs**: Claude reads the pages, the costs, the languages, the versions and the reviewers' feedback.

   A page goes through four states, and the lowest one is what counts:
   - no image: nothing has been drawn yet;
   - generations, but nothing validated: the right image is still being looked for;
   - a validated image, texts not yet validated: the image is found, the page is still "being lettered";
   - validated texts: the page is finished.

   A finished page can also be locked: you put the padlock on it, nothing moves there any more. Claude counts them: this is what is secured for good.

   Pages are referred to by their workshop number ("01", "12"), the one you see on screen. Chapters are not pages and are counted separately. The front cover and the back cover, when the album has them, are also separate pages: Claude tells you whether they exist and where they stand, without counting them among the pages. A flat cover carries its back cover: Claude tells you so, with the width of its spine.

   For each language, Claude tells you how many pages are translated, how many are behind the original text (a line corrected since the translation) and how many are validated. For versions, it tells you the last frozen version, if there is one, and what has moved since.

   It also reads the reviewers' feedback that has not been handled yet, left from a reading link or in the workshop: how many there are and, for each one, its page, its text, its author, where it comes from and the version that was being read. It counts them per page. It only reads them: marking a piece of feedback as handled is done in the workshop.

   It also notes the pages whose last generation failed, with the reason:
   - refused by the safety filter: it must be reworded, with `/bd-planches`. Claude tells you what was objected to (for instance "refused for violence");
   - your OpenAI account has no credit left: nothing will be generated before a top-up;
   - your OpenAI spending limit is reached: it must be raised, or you wait for the next month;
   - your OpenAI key is refused: it must be removed then pasted again in "Mon compte" (My account), "Clés API" (API keys) tab;
   - a passing failure: the generation is to be run again.

   Exhausted credit, a reached limit or a refused key apply to the whole album, not to one page: Claude tells you once, at the top, rather than page by page.

5. **The review**: it is given in this order.
   - a status sentence, for instance "62 pages, 41 finished, 12 being lettered, 9 to draw";
   - what the album has cost: the total, and the share still in progress if there is one. A generation in progress is only an estimate, and Claude tells you so;
   - the next pages to handle: the first 3 to 5, in album order, that are not finished, with what they are missing;
   - unhandled feedback from reviewers, if there is any: how many, and on which pages. It is pending work that the figures do not show;
   - the refused or stopped pages, with their reason in plain words and what to do. A page refused by the filter is not counted "to draw" like the others: it needs rewording, and saying so avoids running it again as it is.

   If the album is finished, Claude tells you so frankly and offers what comes next: page numbers, freezing a version, enlarging the images, producing the print master, which `/bd-album` chains together.

The review stays short and factual: figures and a sentence, not a dashboard. The costs are the workshop's, which come from the actual invoices: Claude never recalculates them itself, and does not present an estimate as a billed amount. If a generation has stayed "in progress" for a very long time, it points it out: it may have failed without being marked.

## What it creates for you

- A progress report in the conversation: the state of the album, its cost, the next pages, the reviewers' feedback still pending, what is blocking
- The next step, named with its command

This command reads and reports: it draws nothing, validates nothing and reruns nothing.

## Prerequisites

- Node.js on your computer
- The workshop linked to Claude Code (otherwise Claude sends you to `/start-hyperbd`)
- A project in the workshop (without one, Claude sends you to `/new-bd`)

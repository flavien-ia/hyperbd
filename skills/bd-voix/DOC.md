# /bd-voix

Sets the voice bible of your album, character by character, and proves through a measured blind test that the voices can really be told apart.

## When to use it

After the cast and the art direction, before writing any dialogue at all. You can also say "the voice bible" or "how they speak". It is work people think they can skip (write the scenes, adjust later): in practice nobody ever adjusts, and the whole album ends up written in a single voice, handed out among several names.

Without a cast, the skill stops and sends you to `/bd-perso`: a voice is set on someone, not on a role.

If a voice bible already exists, Claude tells you what it covers and offers to complete it rather than redo it.

## How it works

Claude shows progress as a short checklist.

1. **The starting point**: Claude rereads the bible, the graphic bible, the characters of the world and the scenes.
2. **The registers**: one register per character who plays in more than two scenes. The extras have none: they only need not to speak like the protagonists. For each one, Claude proposes, and you validate:
   - the level of language, and where it comes from ("he speaks like the textbook he learnt by heart at fifteen" rather than "formal");
   - the rhythm: the length of the sentences, whether they cut in, whether they let things trail;
   - two or three tics, not ten;
   - what they would never say;
   - which way their voice bends under pressure.

   Claude draws them from the character's sheet and from the tensions between the characters. It makes the voices diverge on purpose: for two characters close in origin and background, it chooses what they differ on (the pace, the relation to questions, the degree of politeness, what they do with silences).
3. **The samples**: Claude writes 3 to 5 canonical lines per main character. Not maxims: sentences they say in an ordinary situation.
4. **The blind test**: this is the heart of this skill.
   - The names are removed from the lines.
   - An independent reviewer attributes each line to a character. It only receives the registers, never the samples with their name, and it must rely on the voice alone (sentence length, level of language, turns of phrase, tics), not on the subject discussed.
   - The result is counted, not estimated: the rate of correct attributions, the rate you would get by always answering the character who speaks the most, the gap between the two, a mark out of 10 and the confusions, named.
   - If the verdict says the voices are differentiated, you go on. If it says two voices are interchangeable, Claude does not rewrite everything: it rereads the confused lines, finds what they have in common, makes a single axis diverge, then runs the test again with a fresh reviewer.
   - Three passes at most. Beyond that, Claude keeps the best version, tells you frankly the rate obtained and points out which voices remain close.

   A good rate can be misleading: if each character has their own subjects, they are recognised by the theme and not by the voice. So before trusting a good score, Claude checks that each one talks about things the other could bring up; otherwise, it rewrites the samples on shared situations and runs the test again. Below 12 lines, the rate is unreliable: it is read as an indication, not as a verdict.
5. **The writing conventions**: Claude proposes default values, adjusts them to your project, and you validate.
   - Orality and contractions: "je ne sais pas" or "j'sais pas" (the full form or the clipped one), and in whose mouths.
   - Silences: a character's silence takes up a panel and counts as a beat. Rare, otherwise the beat is worth nothing any more.
   - Shouts: what is done, and from what intensity.
   - Narration captions: the project allows itself them, or not.
   - Documents read on the page: their language is written, not spoken.
   - Typography: typographic apostrophes, French quotation marks, and never an em dash or an en dash, anywhere.
   - Names used in address: by default, people do not call each other by their first name in conversation, the lettering already says who is speaking.

   Added to these are what the breakdown inherits from the graphic bible (the layout template, the room for the lettering, the signature layout effect: they are recalled, not decided again; if the layout is still "à trancher" (to be decided) there, it is written as such, and the test page or the breakdown will settle it) and four breakdown reflexes to watch: the scene that ends on a silent panel, the emotion in a close-up of a face, the double page cut into two symmetrical halves, the silhouette from behind as a closing. Each is good once and becomes a tic at the third: each use will have to be a choice.
6. **Writing the voice bible**: Claude composes the document and writes it in the project. If one already existed, it rewrites it rather than creating a second one. It writes in the journal what was decided: the axes of divergence kept, the attribution rate obtained (it is the proof that the bible was checked), the voices that remained close.
7. **The summary**: the voices set and what separates them, the attribution rate obtained, the conventions settled, what remains fragile. Claude announces what comes next: `/bd-dialogues`.

You can name the project when launching the command.

## What it creates for you

- The voice bible, in the project: the registers, the canonical lines and the writing conventions
- In the journal: the axes of divergence kept, the measured attribution rate, the voices that remained close

What is not done:

- No scene dialogue is written: that is `/bd-dialogues`
- The extras have no voice set

## Prerequisites

- An access to the workshop (otherwise `/start-hyperbd`)
- A cast in the world (otherwise `/bd-perso`)
- The art direction set
- Node.js on your computer (`/start-hyperbd` installs it if it is missing)

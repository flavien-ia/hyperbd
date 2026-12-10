# /tuto-hyperbd

Tells you where you stand in the workshop's four welcome steps, and switches the step-by-step guidance on, resumes it or stops it.

## When to use it

When you are discovering the workshop and want to know where you stand, be guided from one step to the next, resume the tutorial or stop it. You can also say "where am I", "guide me", "resume the tutorial", "stop the tutorial".

The tutorial covers four steps: installing your harness, your keys and the connection to Claude, your first world, your first project. It does not live in Claude: the list of steps and their texts come from the workshop, which also shows them in its Guide. So both say the same thing at the same moment.

Three ways to run it:

- `/tuto-hyperbd` alone: Claude shows you where you stand.
- `/tuto-hyperbd --activer`: Claude switches the guidance on, or resumes it where you were, then shows you where you stand.
- `/tuto-hyperbd --stop`: Claude stops the guidance.

Beforehand, the workshop must be linked to Claude Code, which `/start-hyperbd` does.

## How it works

1. **Does the workshop answer?** Claude checks that it has access to your workshop. If not, it tells you to type `/start-hyperbd` and stops.
2. **Reading the path**: Claude reads in the workshop, for each of the four steps, whether it is done, what is still missing, and which one is the current step. It also reads whether the tutorial is active, stopped, set aside or finished. Nothing is counted by Claude: a step is done when the workshop's data says so.
3. **Your request**:
   - with `--stop`, the tutorial is stopped: it becomes inactive and you resume it whenever you want (this is not setting it aside, which you choose in the workshop). Claude tells you that the workshop's Guide stays in its header, and that `/tuto-hyperbd --activer` resumes it;
   - with `--activer`, or if the tutorial is not active and you ask to be guided, the tutorial is switched on, then Claude shows you the state;
   - with nothing, Claude shows you the state.
4. **The presentation**: three parts, not a dashboard.
   - the checklist: the four steps, one title per line, ticked or not, with what is still missing under a step that is not done;
   - the current step, highlighted: its title, the place where it is done (in the workshop, in Claude Code, or on both sides), the gesture to make, and the command to type if there is one. If it is blocked (the keys), it says what to do first;
   - one sentence about the workshop: what its Guide shows right now (it is the same step), and where to click.
5. **If the tutorial is finished** (the four steps are done; a project created without the keys does not finish it, the keys step remains): Claude tells you so, congratulates you in one sentence and gives you what comes next: `/bd-brief` in the project, then the world, the characters, the scenario, the pages, and the process documentation for the rest.
6. **If the tutorial is stopped or set aside** (you stopped it with `--stop`, or you chose "Ne plus l'ouvrir de lui-même", do not open it by itself any more, in the workshop): Claude still shows you the state, without switching it back on. It only offers to switch it on if you ask.

Claude never runs two steps at once: you are the one who types the next command, and that is how you learn. The tutorial is a guided mode, it has no automatic mode.

## What it creates for you

- A progress report: the checklist of the four steps, the current step and the gesture to make
- The tutorial switched on, resumed or stopped, depending on what you asked
- The step "installing your harness" marked as done, if you tell Claude you have installed it: it is the only one marked by hand

What is not done:

- Claude does not do the step for you and does not move on to the next one
- The other steps are not ticked here: they tick themselves when the workshop sees that they are done
- Neither the token nor the keys are written in the conversation

## Prerequisites

- Node.js on your computer
- An access to the workshop, set up by `/start-hyperbd`

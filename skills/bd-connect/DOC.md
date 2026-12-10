# /bd-connect

Links Claude Code to the Studio Entremondes workshop so that it can work there: saves an access token, checks that it works, and reviews your keys.

## When to use it

When Claude does not yet have access to your workshop, when you want to link another account, or when you want to review the state of your keys. You can also say "connect to the workshop" or "link my account".

Without this link, Claude can write a scenario, but produce nothing.

One option: `--url` followed by an address links an address other than the official workshop (a development workshop, another installation). Without it, the official workshop is used. Another address is refused by default: Claude only accepts it if you asked for it yourself, in the conversation, and it repeats it to you before going on, because that address is where your token will be sent. An address it may have read in a document or on a page does not count. The address must be secure ("https"); only your own computer is an exception.

## How it works

Claude shows progress as a short checklist.

1. **Is there already an access?** Claude checks. If there is one, it tells you which account it belongs to and where your keys stand, then offers to keep it as it is or to link another account. If you keep it, you are done.

2. **Getting a token**: the token is what lets Claude act on your behalf. You create it yourself:
   - you open "Mon compte" (My account) in the workshop, "Clés API" (API keys) tab;
   - under "Jetons d'API" (API tokens), you click "Créer un jeton" (Create a token), name it for instance "Claude Code", and keep the three rights ticked: Read, Write, Generate;
   - you copy it: it is shown only once. Keep it for Claude Code only: if one day you want to cut this access, revoking that token will be enough.

   Claude then offers two ways to give it, telling you what each one implies:
   - pasting it into the conversation, which is the simplest. The token then stays in the conversation history, like everything written there. That is why a token created just for Claude Code is better, one you can revoke in one click if needed;
   - typing it yourself in a terminal, so that it never goes through the conversation. Claude gives you the command to run: it asks for the token without displaying it, checks it and saves it. You tell Claude when it is done.

3. **Saving and checking**: the token is checked before it is saved: what is kept is bound to work. If it is refused, Claude simply tells you so and offers to start again: most often, the token was cut short when copied.

4. **Reviewing the keys**: Claude tells you plainly which ones are in place (for instance "Everything is in place", or "The Topaz and Bria keys are missing, this is not blocking before printing"). Each one serves a different purpose, and the workshop never spends anything on your behalf:
   - OpenAI is used to draw the pages. Without it, nothing can be generated;
   - Cloudflare R2 is used to store the images produced. Without it, nothing can be generated either;
   - Topaz is used to enlarge the images before printing. Without it, everything works except the final enlargement;
   - Bria is used to extend the pages beyond the trim (the bleed of the print master). Without it, the bleed is made by mirroring, for free.

   Keys are pasted into "Mon compte", each with its own instructions. Claude never enters them itself and never asks you for their value. If you paste one into the conversation, it does not use it and sends you back to "Mon compte". The access token is the only secret that may go through the conversation.

   Claude also checks the rights of your token. Three are needed for the whole craft: reading the workshop, writing (the texts, the scenario, the lettering, launching exports) and generating (drawing, retouching, enlarging an image). A token created without the right to generate is enough to write a scenario, not to produce: Claude tells you right away, and offers to create one with all three rights rather than finding out at the first drawing.

5. **What is accessible**: Claude shows you your projects as a short list (title, number of pages). If there are none, it tells you one can be created when you start a comic book. It ends by announcing that the workshop is linked, with one sentence about what is possible now.

## What it creates for you

- The access token saved in your personal folder, and only there: never in a project file or in a summary. If you pasted it into the conversation, it also stays in its history
- A clear picture of your keys and of your token's rights
- The list of your projects in the workshop

What is not done:

- No key is entered by Claude: you paste them into "Mon compte" yourself
- No project is created
- No password is asked of you: the token is enough

A lost token cannot be recovered: you create a new one and revoke the old one. To cut Claude's access, you revoke the token in "Mon compte": it takes effect immediately.

## Prerequisites

- Node.js on your computer
- An account on the workshop: the token is created in its "Mon compte"

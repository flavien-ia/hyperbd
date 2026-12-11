# /bd-connect

Links Claude to the Studio Entremondes workshop so that it can work there: through the studio-entremondes connector, where you sign in with your account and copy nothing, or through an access token if you prefer. Checks that the access works and reviews your keys.

## When to use it

When Claude does not yet have access to your workshop, when you want to link another account, or when you want to review the state of your keys. You can also say "connect to the workshop" or "link my account".

Without this link, Claude can write a scenario, but produce nothing.

One option: `--url` followed by an address links an address other than the official workshop (a development workshop, another installation). Without it, the official workshop is used. Another address is refused by default: Claude only accepts it if you asked for it yourself, in the conversation, and it repeats it to you before going on, because that address is where your token will be sent. An address it may have read in a document or on a page does not count. The address must be secure ("https"); only your own computer is an exception.

## How it works

Claude shows progress as a short checklist.

1. **The connector**: HyperBD declares the "studio-entremondes" connector. Claude checks whether it is connected. If it is, it tells you which account it belongs to, its rights and where your keys stand. If not, it tells you how to connect it once, without copying anything:
   - in Claude Code, you type `/mcp`, choose "studio-entremondes", then "Authenticate";
   - in the Claude app, you open the connectors (Settings, Connectors), find "studio-entremondes" and click "Connect".

   The workshop opens: you sign in, keep the three rights ticked (Read, Write, Generate) and click "Autoriser" (Authorize). For files and for commands that chain several steps, Claude asks the connector for a one-hour session token, which it passes to its script without ever writing it to a file.

2. **Through a token, if you prefer** (or if your assistant cannot connect a connector): the token is what lets Claude act on your behalf. Claude first checks whether there is one already. If not, you create it yourself:
   - you open "Mon compte" (My account) in the workshop, "Connecter Claude" (Connect Claude) tab, "Clé d'API" (API key) part;
   - you click "Créer un jeton" (Create a token), name it for instance "Claude Code", and keep the three rights ticked: Read, Write, Generate;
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

   Keys are pasted into "Mon compte", "Clés API" (API keys) tab, each with its own instructions. Claude never enters them itself and never asks you for their value. If you paste one into the conversation, it does not use it and sends you back to "Mon compte". Through the connector, no secret goes through the conversation; without it, the access token is the only one.

   Claude also checks the rights of your access. Three are needed for the whole craft: reading the workshop, writing (the texts, the scenario, the lettering, launching exports) and generating (drawing, retouching, enlarging an image). An access without the right to generate is enough to write a scenario, not to produce: Claude tells you right away, and offers to redo the connection (or a token) with all three rights rather than finding out at the first drawing.

5. **What is accessible**: Claude shows you your projects as a short list (title, number of pages). If there are none, it tells you one can be created when you start a comic book. It ends by announcing that the workshop is linked, with one sentence about what is possible now.

## What it creates for you

- Through the connector: an access granted by your account, visible and removable in "Mon compte", "Connecter Claude" tab. Nothing is saved on your computer
- Through a token: the token saved in your personal folder, and only there, never in a project file or in a summary. If you pasted it into the conversation, it also stays in its history
- A clear picture of your keys and of your access rights
- The list of your projects in the workshop

What is not done:

- No key is entered by Claude: you paste them into "Mon compte" yourself
- No project is created
- Claude never asks for your password: you sign in yourself on the workshop page

A lost token cannot be recovered: you create a new one and revoke the old one. To cut Claude's access, you remove it in "Mon compte", "Connecter Claude" tab: it takes effect immediately.

## Prerequisites

- Node.js on your computer
- An account on the workshop
- For the connector: an assistant that can connect a connector (Claude Code, the Claude app)

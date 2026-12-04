# Lexika skills

Skills that let an AI coding assistant use [Lexika](https://lexika.ai): make images, videos and audio in the Media Studio, and keep a Brain as its long-term memory. They work in Claude Code, Codex, Cursor, Gemini CLI and any other assistant that reads [Agent Skills](https://agentskills.io).

| Skill | What it does |
| --- | --- |
| `lexika-generate` | Pictures, photo edits, videos, voiceovers, music and sound effects with the studio's models (Seedance, Kling, Nano Banana, Seedream, Eleven and more), paid from your stars. |
| `lexika-brain` | A Brain as the assistant's memory: it recalls what you decided in earlier sessions and notes what will matter later. Your other assistants share the same Brain. |

Both drive the `lexika` command-line tool, which signs in to your own Lexika account. Connecting assistants and the CLI comes with Lexika's paid plans.

## Install

Tell your assistant:

> Install the Lexika CLI with `npm install -g @lexika/cli`, run `lexika auth login` and let me finish the sign-in, then install the skills with `npx skills add intelika-ai/lexika-skills`.

Or do it yourself:

```sh
npm install -g @lexika/cli        # Node.js 20.3 or newer
lexika auth login                 # opens your browser
npx skills add intelika-ai/lexika-skills
```

`npx skills add` asks which assistants to install into. Add `-g` to install for every project instead of the current one.

### Claude Code plugin

The plugin installs the same two skills and also shows your Brain to Claude at the start of every session, so memory works from the first message.

```
/plugin marketplace add intelika-ai/lexika-skills
/plugin install lexika@lexika
```

## Try it

- "Make a 16:9 picture of a teal lighthouse at dusk with Lexika."
- "Turn ./product.png into a six-second video where the camera circles it."
- "Read this paragraph as a calm voiceover and save it as an mp3."
- "Remember that we release on Tuesdays and why."
- "What did we decide about the pricing page?"

## A Brain as your assistant's memory

Pick the Brain once:

```sh
lexika brain list
lexika brain use "My notes"            # for every folder
lexika brain use "Acme app" --project  # for this folder only, kept in .lexika.json
```

Outside the Claude Code plugin, add the memory rules to your assistant's own instruction file, so it recalls and notes things without being asked:

```sh
lexika brain setup --print --agent codex   # shows what it would add, and where
lexika brain setup --agent codex
lexika brain setup --remove --agent codex  # takes it out again
```

What the assistant saves is stored in your Lexika workspace, where you can read, edit and delete it. A Brain in a shared workspace is visible to that workspace's members.

## ChatGPT and Codex plugin

`plugins/lexika` is the Lexika plugin for ChatGPT and Codex. It needs no CLI: it connects Lexika's MCP server and brings the same two skills, written for the server's tools. In Codex:

```sh
codex plugin marketplace add intelika-ai/lexika-skills
codex plugin add lexika@lexika
```

## Without the CLI

Lexika is also an MCP server, for assistants that cannot run commands: `https://api.lexika.ai/mcp`. The steps for each app are on [lexika.ai/media/mcp](https://lexika.ai/media/mcp).

## Working on this repository

`node scripts/check.mjs` checks the manifests, the skills' frontmatter and the plugin's listing texts. `skills/lexika-generate/references/workflows.md` is shared: after changing it, copy it over the same file under `plugins/lexika/skills/`.

## Help

[lexika.ai/support](https://lexika.ai/support)

## Licence

MIT. See [LICENSE](LICENSE).

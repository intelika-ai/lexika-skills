---
name: lexika-generate
description: Generate and edit images, videos and audio in Lexika's Media Studio through the `lexika` CLI. Use when the user asks for a picture, an illustration or a photo edit, a video, a photo brought to life, a video edit, a voiceover, speech or dialogue, music, a sound effect, a changed or dubbed voice, or names a model Lexika hosts (Seedance, Kling, Nano Banana, Seedream, Grok Image, Wan, Eleven). Not for remembering things across sessions, which is lexika-brain.
allowed-tools: Bash
---

# Lexika: generate media

Lexika's Media Studio runs about 130 image, video and audio models behind one command, `lexika generate`, paid from the user's **stars**. Add `--json` to every command and read the result from stdout: one JSON document, and on failure `{"error":{"code","message"}}` with a non-zero exit code. Talk to the user in plain words: the link, the saved file, the stars spent. Keep ids and JSON to yourself.

## 1. Ready check

Run `lexika auth status --json`.

- **Command not found:** `npm install -g @lexika/cli` (Node.js 20.3 or newer), then run it again.
- **Exit 3:** run `lexika auth login`. It opens the user's browser and waits; tell the user to approve "Lexika CLI" there. Where no browser can open, `lexika auth login --no-browser` prints a link for the user to open on this same machine.

Then run `lexika workspace current --json`. On `WORKSPACE_REQUIRED`, show the user the candidate names, ask which workspace should pay, and run `lexika workspace use "<name>"`.

Ready when both commands exit 0.

## 2. Pick the model

`lexika model list --kind image|video|audio --json` returns one row per model: `id`, `name`, `workflow`, `inPlan`, `tags`. Choose by **workflow**, the kind of job a model does. [references/workflows.md](references/workflows.md) maps what users ask for to a workflow.

- A model the user names wins. Match it against `name`.
- Otherwise take a row with the right workflow and `inPlan: true` that is tagged `TOP`. With no `TOP` row, take the first: the list is in the studio's own order.
- For "fast", "cheap" or "a draft", prefer the Flash, Turbo or Lite member of the same family.

Stay with the chosen model for follow-ups on the same piece of work.

## 3. Read the model's inputs

`lexika model get <id> --json` lists the model's `fields`. Each field is a flag, `--<name> <value>`. Set every required field, and set an optional one only when the user's request bears on it (shape, length, resolution, voice); the defaults are the studio's own.

- A **media** field takes the user's file as a local path or an `https` link (the CLI adds it to the library first), or a library file id. Repeat the flag for several files.
- `mentions` shows how the prompt points at a file, for example `@Image 1` for the first picture given.
- A voice field takes a voice `key` from the field's `voices`. Pick by `gender`, `accent` and `useCase` when the user describes a voice.
- Write a value that begins with a dash as `--<name>=<value>`, so it is read as the value.

## 4. Price it, then say the price

`lexika generate cost <id> <flags> --json` answers `quote.stars` and `quote.problems`. Fix every problem and quote again until `problems` is empty.

Tell the user the price in one short line, and wait for a yes before the first generation of a piece of work. After a yes, more takes at that price or below need no new question.

## 5. Create and deliver

```sh
lexika generate create <id> <flags> --max-stars <quoted stars> --wait --download <folder> --json
```

Use the user's project folder, or the current one, for `--download`. A picture takes about half a minute and a video a few minutes; `--wait` holds until it ends.

- **Exit 0:** give the user each `generation.outputs[].url`, the saved path from `downloads[].path`, and the stars spent.
- **Exit 6:** the generation failed and its stars were returned. Say what `generation.failure` reports. When the cause is the prompt or a file (a moderation refusal, a file the model cannot read), change that and offer one more try.
- **Interrupted:** the generation goes on at Lexika. `lexika generate get <generation id> --wait --download <folder> --json` picks it up.

Any other error code: [references/errors.md](references/errors.md).

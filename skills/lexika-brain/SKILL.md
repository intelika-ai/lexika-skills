---
name: lexika-brain
description: Use a Lexika Brain as long-term memory through the `lexika` CLI, so what the user decided or said in earlier sessions is still known. Use when the user asks to remember, recall, note or forget something, asks what was decided, preferred or done before, states a lasting fact, preference or decision, or asks to set up a Brain as this assistant's memory. Not for making pictures, videos or audio, which is lexika-generate.
allowed-tools: Bash
---

# Lexika: a Brain as long-term memory

A **Brain** is a store of entries (a title and markdown content) kept in a Lexika workspace and searched by meaning. It outlives every session, and the user's other assistants read and write the same one. Add `--json` to every command and read the result from stdout. With the user, speak of what you remembered or noted; keep ids and JSON to yourself.

## 1. Ready check

Run `lexika brain context`. It names the Brain in use in this folder, says whether you may write to it and who else reads it, and gives its digest. Read it once per session. When it says memory is off, it also says why:

- **Command not found:** `npm install -g @lexika/cli` (Node.js 20.3 or newer).
- **Signed out:** run `lexika auth login`; it opens the user's browser, and the user approves "Lexika CLI" there.
- **No Brain chosen:** `lexika brain list --json`, ask the user which Brain is their memory (or offer `lexika brain create "<name>"`), then `lexika brain use "<name>"`. Add `--project` when this folder should have its own Brain; that writes `.lexika.json` here.

Ready when `lexika brain context` names a Brain.

## 2. Recall

Search before you answer anything that depends on earlier sessions: the user's projects, preferences, past decisions, people and names they use, or how something was done last time.

1. `lexika brain search <words> --json` returns the closest entries with a `score` and a short `snippet`. Search the topic, then once more in other words when the first search comes back thin.
2. `lexika brain get <entryId> [<entryId> ...] --json` returns each entry in full. Read every entry you will rely on: a snippet is only its opening.
3. `lexika brain neighbors <entryId> --json` follows an entry's links when the answer may sit in related entries.

When you answer from memory, say so and name the entry's title. When nothing relevant comes back, say that you have no note on it.

## 3. Save

Save when the user states something that will matter in a later session (a decision and its reason, a preference, a fact about their work, a name, a convention), and whenever they ask you to remember something.

```sh
lexika brain save --title "<what this is about>" --content "<the entry>" --json
```

Write the entry so a different assistant understands it months from now with nothing else to read: full names instead of "he" or "this project", the date when timing matters, the reason beside the decision. One subject per entry. Long content goes through `--file <path>` or stdin (`-`).

- **`SIMILAR_ENTRY_EXISTS`:** an entry on this subject is already there, in `error.details`. Read it. If the new fact replaces it, save again with `--supersedes <its id>`. If it adds nothing, save nothing. Use `--force` only when the user asked to keep both.
- **`READ_ONLY`:** the user is a member here, and only a workspace's owner and admins write to its Brains. Tell the user once.

Keep out of the Brain: passwords, keys and tokens, other people's personal details, and anything true only today. A Brain in a shared workspace is read by its members.

## 4. Forget

Deleting an entry is permanent. Delete only on the user's request: show them the entry's exact title, and after their yes run

```sh
lexika brain delete <entryId> --confirm-title "<the exact title>" --json
```

## Make the Brain this assistant's standing memory

Recall and saving work best when the rules are in context from the first message. `lexika brain setup --print --agent <claude-code|codex|gemini>` shows the short block it would add to that assistant's own global instruction file, and which file. Show both to the user, and on their yes run the same command without `--print`. `lexika brain setup --remove --agent <name>` takes it out again. Cursor keeps its user rules in its settings: `--print --agent cursor` shows the block for the user to paste there.

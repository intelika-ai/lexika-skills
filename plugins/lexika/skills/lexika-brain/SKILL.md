---
name: lexika-brain
description: Use a Lexika Brain as long-term memory with the Lexika tools, so what the user decided or said in earlier chats is still known. Use when the user asks to remember, recall, note or forget something, asks what was decided, preferred or done before, or states a lasting fact, preference or decision. Not for making pictures, videos or audio, which is lexika-generate.
---

# Lexika: a Brain as long-term memory

A **Brain** is a store of entries (a title and markdown content) kept in a Lexika workspace and searched by meaning. It outlives every chat, and the user's other assistants read and write the same one. You reach it through the Lexika tools named below. With the user, speak of what you remembered or noted; keep ids and raw tool output to yourself.

## 1. Find the Brain

Call `get_account`, then `list_brains` with the workspace's id. Each Brain has a name, an entry count and a digest of what it holds.

- One workspace with one Brain: use it.
- Several: use the one the user named. Otherwise show the names and ask once which Brain is their memory, and keep to it for the rest of the chat.
- None: offer to make one with `create_brain`.

`get_account` gives the user's `role` in each workspace. A member reads a workspace's Brains; only its owner and admins write to them.

## 2. Recall

Search before you answer anything that depends on earlier chats: the user's projects, preferences, past decisions, people and names they use, or how something was done last time.

1. `search_brain` with a `query` returns the closest entries with a `score` and a short `snippet`. Search the topic, then once more in other words when the first search comes back thin.
2. `get_brain_entries` returns each entry in full. Read every entry you will rely on: a snippet is only its opening.
3. `get_entry_neighbors` follows an entry's links when the answer may sit in related entries.

When you answer from memory, say so and name the entry's title. When nothing relevant comes back, say that you have no note on it.

## 3. Save

Save when the user states something that will matter in a later chat (a decision and its reason, a preference, a fact about their work, a name, a convention), and whenever they ask you to remember something. Call `save_to_brain` with one or more `entries`, each a `title` and `content`.

Write each entry so a different assistant understands it months from now with nothing else to read: full names instead of "he" or "this project", the date when timing matters, the reason beside the decision. One subject per entry.

- **A result with `similar_found`:** an entry on this subject is already there, in `existing`. Read it. If the new fact replaces it, call `replace_brain_entry` with its `entryId` and the new title and content. If it adds nothing, save nothing. Save again with `force` only when the user asked to keep both.
- **`READ_ONLY`:** the user is a member of this workspace. Tell them once that its owner and admins write to its Brains.

Keep out of the Brain: passwords, keys and tokens, other people's personal details, and anything true only today. A Brain in a shared workspace is read by its members.

## 4. Forget

Deleting an entry is permanent. Delete only on the user's request: show them the entry's exact title, and after their yes call `delete_from_brain` with the entry's id and that title as `confirmTitle`.

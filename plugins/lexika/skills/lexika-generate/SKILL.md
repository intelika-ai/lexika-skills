---
name: lexika-generate
description: Generate and edit images, videos and audio in Lexika's Media Studio with the Lexika tools. Use when the user asks for a picture, an illustration or a photo edit, a video, a photo brought to life, a video edit, a voiceover, speech or dialogue, music, a sound effect, a changed or dubbed voice, or names a model Lexika hosts (Seedance, Kling, Nano Banana, Seedream, Grok Image, Wan, Eleven). Not for remembering things across chats, which is lexika-brain.
---

# Lexika: generate media

Lexika's Media Studio runs about 130 image, video and audio models, paid from the user's **stars**. You reach it through the Lexika tools named below. Talk to the user in plain words: what was made, where it is, the stars spent. Keep ids and raw tool output to yourself.

## 1. Find the workspace

Call `get_account`. It lists the user's workspaces with their role in each. With one workspace, use it. With several, ask the user which one should pay, unless they already named it. Pass its id as `workspace_id` to every tool below.

## 2. Pick the model

`list_media_models` with `kind` (`image`, `video` or `audio`) returns one row per model: `id`, `name`, `workflow`, `inPlan`, `tags`. Choose by **workflow**, the kind of job a model does. [references/workflows.md](references/workflows.md) maps what users ask for to a workflow.

- A model the user names wins. Match it against `name`.
- Otherwise take a row with the right workflow and `inPlan: true` that is tagged `TOP`. With no `TOP` row, take the first: the list is in the studio's own order.
- For "fast", "cheap" or "a draft", prefer the Flash, Turbo or Lite member of the same family.

Stay with the chosen model for follow-ups on the same piece of work.

## 3. Read the model's inputs

`get_media_model` returns the model's `fields`. Build the `input` object from them: set every required field, and set an optional one only when the user's request bears on it (shape, length, resolution, voice); the defaults are the studio's own.

- A **media** field takes library file ids, never a link. To use the user's own file:
  - a file attached to this chat: `import_media_from_url` with `file`;
  - a public `https` link: `import_media_from_url` with `url`;
  - a file already in their studio: `list_library_files`, and match by name.
  Each returns the file's `id`. An earlier generation's `outputs[].assetId` works the same way.
- `mentions` shows how the prompt points at a file, for example `@Image 1` for the first picture given.
- A voice field takes a voice `key` from the field's `voices`. Pick by `gender`, `accent` and `useCase` when the user describes a voice.

## 4. Price it, then say the price

`quote_media_generation` with the model and the input answers `stars` and `problems`. Fix every problem and quote again until `problems` is empty.

Tell the user the price in one short line, and wait for a yes before the first generation of a piece of work. After a yes, more takes at that price or below need no new question.

## 5. Create and deliver

Call `create_media_generation` with the same input and `max_stars` set to the quoted stars. Then call `get_media_generation` with `wait_seconds: 45`, and again while the status is `QUEUED` or `RUNNING`. A picture takes about half a minute and a video a few minutes.

- **`COMPLETED`:** the result is shown to the user where the app can show it. Also give each `outputs[].url` as a link, and say the stars spent.
- **`FAILED`:** the stars were returned. Say what `failure` and `rejection` report. When the cause is the prompt or a file (a moderation refusal, a file the model cannot read), change that and offer one more try.

## When a tool answers with an error

The error's `code` says what happened, and its `message` is written for the user.

| Code | What to do |
| --- | --- |
| `PLAN_REQUIRED` | The account is on Lexika's free plan, and these tools work with paid plans. Tell the user that, once, and stop. |
| `OUT_OF_STAR` | Tell the user the price and that the balance is too low. Offer a cheaper model or setting if one fits. |
| `MEDIA_MODEL_NOT_IN_PLAN` | Pick a model with `inPlan: true`. |
| `MEDIA_PRICE_CHANGED` | Quote again and tell the user the new price before going on. |
| `MEDIA_INPUT_INVALID` | Quote the same input to see each problem, fix them, and quote again. |
| `MEDIA_GENERATION_LIMIT_REACHED` | Wait for a running generation to finish (`list_media_generations`), then try again. |
| `LIBRARY_IMPORT_URL_INVALID`, `LIBRARY_IMPORT_FAILED` | Lexika could not fetch the link: it takes public `https` links only. Ask for the file itself or a public link. |
| `LIBRARY_FILE_TYPE_REFUSED`, `LIBRARY_FILE_TOO_LARGE` | Tell the user which file, and the limit in the message. |
| `RATE_LIMITED` | Wait a little and call once more. |

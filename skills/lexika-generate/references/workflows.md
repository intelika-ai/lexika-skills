# Workflows: what the user asks for, and the kind of model that does it

A model's `workflow` (from `lexika model list --json`) says what job it does. Match the request to a workflow first, then pick the model inside it.

## Images (`--kind image`)

| The user wants | Workflow | Give it |
| --- | --- | --- |
| A new picture from a description | `text-to-image`, or `generate-and-edit` with no picture | a prompt |
| A picture changed: restyle, add or remove something, new background | `image-edit`, or `generate-and-edit` with the picture | the picture and a prompt that says what changes |
| A picture that keeps a person, product or logo from reference pictures | `generate-and-edit` | the references and a prompt that names each one (`@Image 1`) |

`generate-and-edit` models do both jobs, so they are the safe pick when the request may turn into an edit later.

## Videos (`--kind video`)

| The user wants | Workflow | Give it |
| --- | --- | --- |
| A clip from a description | `text-to-video` | a prompt |
| A photo or picture brought to life | `image-to-video` | the picture (it becomes the first frame) and a prompt that describes the motion |
| A clip that keeps a subject, product or character from reference files | `reference-to-video` | the references and a prompt |
| A clip that moves from one given picture to another | `first-last-frame` | both pictures |
| An existing video changed or restyled | `video-edit` | the video and a prompt |
| An existing video made longer | `video-extend` | the video |
| A person or object in a video replaced | `object-swap` | the video and the replacement |
| The motion of one video put on another subject | `motion-transfer`, `motion-control` | the driving video and the subject |
| A video dubbed into another language | `video-translate` | the video and the language |

For a video prompt, describe one continuous shot: the subject, what moves, and the camera. Ask for sound only when the model has a field for it.

## Audio (`--kind audio`)

| The user wants | Workflow | Give it |
| --- | --- | --- |
| A voiceover or narration | `text-to-speech` | the script and a voice |
| A conversation between several voices | `text-to-dialogue` | the lines, each with its voice |
| A recording spoken in another voice | `voice-change` | the recording and a voice |
| A recording dubbed into another language | `audio-translate` | the recording and the language |
| A sound effect or ambience | `sound-effects` | a description of the sound |
| A voice separated from background noise | `voice-isolation` | the recording |
| Music | `text-to-music` | a description of the music |

A speech script is read exactly as written. A tag in square brackets, such as `[laughs]` or `[whispering]`, directs the delivery where the model's script field says it does.

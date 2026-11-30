# 03 Generate video from a prompt

[Generate video from a prompt](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/3-generate-video-from-prompt?pivots=text)

- Generation is **asynchronous**: submit the job, then pick up the file when the status is `completed`. A clip usually takes 1 to 5 minutes.
- Shorter clips follow the prompt more reliably. Two 4-second clips stitched together often beat one 8-second clip.
- Content filters can refuse the prompt and return no video.

| Parameter | Values |
| --- | --- |
| `prompt` | Required text |
| `model` | `sora-2` or `sora-2-pro` |
| `size` | `1280x720` or `720x1280` |
| `seconds` | `"4"`, `"8"`, or `"12"` (default 4). Pass a string. |
| `input_reference` | JPEG, PNG, or WebP used as the **first frame**. Resolution must match `size`. |
| `remix_video_id` | ID of a finished video to edit |

![Video playground with a text prompt and duration.](images/video-playground.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/3-generate-video-from-prompt?pivots=text) (CC BY 4.0).

Write the prompt like a shot list: framing, subject, action in beats, lighting, and style. `A beautiful street at night` is weaker than `Wet asphalt, zebra crosswalk, neon signs reflecting in puddles`.

Remix changes **one** thing and keeps the layout. `same shot, switch to 85mm lens` stays closer to the source than a new scene.

## Lab: generate a clip in the playground

The playground deploy is the same retired `sora-2` model as [02](02-deploy-video-model.md). The prompt the exercise used: `A director giving a presentation in a modern conference room.` Duration: **4** seconds. When the clip appears, edit it with `Use an inviting instrumental as the background music.` [04](04-generate-video-in-python.md#lab-create-poll-remix-and-download) is the same create / remix / image-reference flow in code.

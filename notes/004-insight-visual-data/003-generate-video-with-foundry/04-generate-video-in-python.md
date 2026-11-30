# 04 Generate video in Python

[Generate video in Python](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/4-generate-video-in-python?pivots=text)

- Three steps: `videos.create`, poll with `videos.retrieve`, then `videos.download_content(..., variant="video")` and `write_to_file`.
- Reference images: pass an open file to `input_reference`. Faces are rejected. Landscapes, objects, and animated characters are allowed. The image pixel size must equal `size`.
- Remix: `videos.remix(video_id=..., prompt=...)` returns a **new** video id. Poll that id.
- At most **two** create jobs at once. A completed video can be downloaded for **24 hours**. On failure, read `video.error`.

| Status | Meaning |
| --- | --- |
| `queued` | Waiting |
| `in_progress` | Generating |
| `completed` | Ready to download |
| `failed` | Check `video.error` |
| `cancelled` | Canceled |

```python
import time

# Start the job. seconds is a string: "4", "8", or "12"
video = client.videos.create(
    model="sora-2",
    prompt="A robot walks through a rainy city street at dusk, neon signs reflecting in puddles",
    size="1280x720",
    seconds="4",
)
# Poll until the job leaves the running states
while video.status not in ["completed", "failed", "cancelled"]:
    print(video.status)
    time.sleep(20)
    video = client.videos.retrieve(video.id)
# variant="video" is the mp4
if video.status == "completed":
    content = client.videos.download_content(video.id, variant="video")
    content.write_to_file("output.mp4")
```

```python
# First frame. The PNG must be 1280x720 for this size
video = client.videos.create(
    model="sora-2",
    prompt="The camera slowly pans across the landscape as clouds drift overhead",
    size="1280x720",
    seconds="4",
    input_reference=open("landscape.png", "rb"),
)
```

```python
# New job that keeps the original shot and changes the palette
video = client.videos.remix(
    video_id="video_abc123",
    prompt="Change the color palette to warm sunset tones",
)
```

## Lab: create, poll, remix, and download

The starter already calls these functions from `main`. Fill in the bodies.

Under **Generate a video from a text prompt**:

```python
video = client.videos.create(
    model=model_deployment,
    prompt="A peaceful mountain lake at sunrise with mist rising from the water",
    size="1280x720",
    seconds="4",
)
video = poll_video_status(video.id)
```

`poll_video_status`:

```python
def poll_video_status(video_id):
    # Keep the same id and replace the object each time retrieve returns
    video = client.videos.retrieve(video_id)
    while video.status not in ["completed", "failed", "cancelled"]:
        print(f"Status: {video.status}. Waiting 20 seconds...")
        time.sleep(20)
        video = client.videos.retrieve(video_id)
    return video
```

`remix_video`:

```python
def remix_video(video_id, prompt):
    video = client.videos.remix(
        video_id=video_id,
        prompt=prompt,
    )
    # The remix id is new; poll that one
    video = poll_video_status(video.id)
    return video
```

`download_video`:

```python
content = client.videos.download_content(video_id, variant="video")
content.write_to_file(output_filename)
```

`generate_video_from_image`, under **Create the video with an image reference** (`reference.png` is in the starter folder):

```python
video = client.videos.create(
    model=model_deployment,
    prompt=prompt,
    size=size,
    seconds=seconds,
    input_reference=open(image_path, "rb"),
)
```

The starter's `main` only has a comment for step 3. It prints "complete" without calling the helper. Under **Generate a video from a reference image**, add the call the exercise uses. `seconds` is the string `"4"`.

```python
video = generate_video_from_image(
    image_path="reference.png",
    prompt="The scene comes to life with gentle movement and ambient lighting",
    size="1280x720",
    seconds="4",
)
if video.status == "completed":
    download_video(video.id, "image_based_video.mp4")
```

Run `python video-app.py` only if a deployment still exists. The exercise wrote `original_video.mp4`, `remixed_video.mp4` (warm sunset tones), and `image_based_video.mp4`. Each clip can take several minutes. New projects cannot deploy `sora-2`.

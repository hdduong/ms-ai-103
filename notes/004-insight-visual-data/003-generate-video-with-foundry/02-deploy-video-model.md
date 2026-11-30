# 02 Deploy a video generating model

[Deploy a video generating model](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/2-deploy-video-model?pivots=text)

- **Sora 2** generates video from a text prompt, a reference image, or an existing video (remix). It can include audio in the output.
- Sizes: landscape **1280×720** and portrait **720×1280**. Durations: **4**, **8**, or **12** seconds.
- Both published **sora-2** versions are retired: `2025-10-06` on July 15, 2026, and `2025-12-08` on November 2, 2026. The retired-model table lists no replacement. Registering the subscription or changing region does not bring them back. The calls in this module are the exam shape of the training lab.
- Responsible AI on this model: content suitable for audiences under 18, no copyrighted characters or music, and no real people (including public figures). Input images that contain a human face are rejected.

## Lab: deploy Sora and set up the app

This deploy step is historical. `sora-2` is retired, so a new project cannot complete the lab as written. The client setup is what the exercise expected.

Lab: [Generate video with Sora](https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/03-generate-video.html). Starter: [`video-app.py`](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/7a0a86d4bbef832d62267b61b08e1a58a312cc27/Labfiles/video-generation/python/video-app.py). The playground check is in [03](03-generate-video-from-prompt.md#lab-generate-a-clip-in-the-playground). The job code is in [04](04-generate-video-in-python.md#lab-create-poll-remix-and-download).

Deploy **Sora-2** (or the video model available in the region) and note the deployment name. The client wants the Azure OpenAI endpoint:

```text
https://{foundry-resource-name}.openai.azure.com/openai/v1/
```

```bash
cd mslearn-ai-vision/Labfiles/video-generation/python
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, openai, azure-identity, requests
pip install -r requirements.txt
az login
```

`.env`:

```dotenv
OPENAI_BASE_URL=https://{foundry-resource-name}.openai.azure.com/openai/v1/
MODEL_DEPLOYMENT=sora-2
```

Under **Add references** and **Get the token provider**:

```python
import time
from openai import OpenAI
from azure.identity import DefaultAzureCredential, get_bearer_token_provider

# Pass the provider itself so the client can refresh the token during a long job
token_provider = get_bearer_token_provider(
    DefaultAzureCredential(),
    "https://cognitiveservices.azure.com/.default",
)
client = OpenAI(
    base_url=endpoint,
    api_key=token_provider,
)
```

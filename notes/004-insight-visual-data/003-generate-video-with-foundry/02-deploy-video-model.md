# 02 Deploy a video generating model

[Deploy a video generating model](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/2-deploy-video-model?pivots=text)

- **Sora 2** generates video from a text prompt, a reference image, or an existing video (remix). It can include audio in the output.
- Sizes: landscape **1280×720** and portrait **720×1280**. Durations: **4**, **8**, or **12** seconds.
- Deployment is restricted. The model may be missing until the subscription is registered, and some regions have no new Sora 2 deployments.
- Responsible AI on this model: content suitable for audiences under 18, no copyrighted characters or music, and no real people (including public figures). Input images that contain a human face are rejected.

## Lab: deploy Sora and set up the app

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

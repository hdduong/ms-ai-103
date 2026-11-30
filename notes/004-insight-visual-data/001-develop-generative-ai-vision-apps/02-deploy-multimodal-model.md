# 02 Use a vision-capable model in the Microsoft Foundry portal

[Use a vision-capable model in the Microsoft Foundry portal](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/2-deploy-multimodal-model?pivots=text)

- A vision chat needs a **multimodal** model: text plus image input. Audio is supported on some of the same models.
- Models called out for this module: **Phi-4-multimodal-instruct**, **gpt-4.1**, and **gpt-4.1-mini**. The lab deploys **gpt-5.2** (or gpt-5.2-mini / gpt-4o if the region has no quota).
- After deployment, the chat playground accepts an uploaded image plus a text question.

![Chat playground with an image attached to the prompt.](images/image-prompt.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/2-deploy-multimodal-model?pivots=text) (CC BY 4.0).

## Lab: deploy the model and set up the app

Lab: [Develop a vision-enabled chat app](https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/01-gen-ai-vision.html). Starter: [`image-chat-app.py`](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/7a0a86d4bbef832d62267b61b08e1a58a312cc27/Labfiles/gen-ai-vision/python/image-chat-app.py). The image prompts continue in [03](03-develop-visual-chat-app.md#lab-ask-about-a-hosted-image).

In Foundry (new portal), deploy **gpt-5.2** with the default settings. Note the deployment name. The client wants the **Azure OpenAI** endpoint, not the project endpoint:

```text
https://{foundry-resource-name}.openai.azure.com/openai/v1
```

```bash
# Work in the starter folder for this lab
cd mslearn-ai-vision/Labfiles/gen-ai-vision/python
# Create and activate a virtual environment
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-identity, openai
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`:

```dotenv
# Azure OpenAI endpoint, including /openai/v1. Not the project URL.
ENDPOINT=https://{foundry-resource-name}.openai.azure.com/openai/v1
# Deployment name from the playground, usually gpt-5.2
MODEL_DEPLOYMENT=gpt-5.2
```

In `image-chat-app.py`, under **Add references** and **Create an OpenAI client**:

```python
from openai import OpenAI
from azure.identity import DefaultAzureCredential, get_bearer_token_provider

# Entra token for Foundry; the scope is ai.azure.com
credential = DefaultAzureCredential()
token_provider = get_bearer_token_provider(credential, "https://ai.azure.com/.default")
# Pass the provider. Calling it once freezes a token that expires mid-chat.
client = OpenAI(
    base_url=openai_endpoint,
    api_key=token_provider,
)
```

The app still loops for a question and does not send an image yet. [03](03-develop-visual-chat-app.md#lab-ask-about-a-hosted-image) adds the image content.

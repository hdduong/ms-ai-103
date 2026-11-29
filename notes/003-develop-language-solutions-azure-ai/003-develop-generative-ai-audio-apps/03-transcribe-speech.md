# 03 Transcribe speech

[Transcribe speech](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-audio-apps/3-develop-audio-chat-app?pivots=text)

- Speech to text with a **generative model**: upload an audio file to a `gpt-4o` transcribe deployment and get text back.
- This is the OpenAI SDK's `AzureOpenAI` client, not the Azure Speech SDK from module 004.
- `AzureOpenAI` wants the bare resource endpoint `https://{resource}.openai.azure.com/` plus an `api_version`. That is different from the `/openai/v1/` endpoint the `OpenAI` client used in [path 001](../../001-develop-generative-ai-apps/003-foundry-sdk/03-choose-an-endpoint-and-sdk.md).

## Lab: transcribe speech.wav

In `transcribe-speech.py`, the starter already reads `.env` and points at the sample file:

```python
# Starter lines: read .env and locate the sample audio beside the script
load_dotenv()
endpoint = os.getenv("MODEL_ENDPOINT")  # https://{resource}.openai.azure.com/
model_deployment = os.getenv("MODEL_NAME")  # gpt-4o-mini-transcribe deployment name
file_path = Path(__file__).parent / "speech.wav"
```

Add the imports, then this under **Create the Azure OpenAI client** and **Call model to transcribe audio file**:

```python
from openai import AzureOpenAI
from azure.identity import DefaultAzureCredential, get_bearer_token_provider

# Entra token for Azure OpenAI, so no key in code
token_provider = get_bearer_token_provider(
    DefaultAzureCredential(), "https://ai.azure.com/.default"
)
# AzureOpenAI takes the bare endpoint and an api_version
client = AzureOpenAI(
    azure_endpoint=endpoint,
    azure_ad_token_provider=token_provider,
    api_version="2025-03-01-preview",
)
# Upload the wav; the file closes when the block ends
with open(file_path, "rb") as audio_file:
    transcription = client.audio.transcriptions.create(
        model=model_deployment,  # deployment name
        file=audio_file,
        response_format="text",  # plain transcript string, not JSON
    )
print(transcription)
```

Run `python transcribe-speech.py`. It plays `speech.wav`, then prints the transcript. The Learn sample opens `speech.mp3` and uses a key; the starter ships `speech.wav` and the lab uses Entra.

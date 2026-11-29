# 02 Choose a speech-capable model

[Choose a speech-capable model](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-audio-apps/2-deploy-multimodal-model?pivots=text)

- The model catalog has speech-capable models from the **gpt-4o** family. Filter and search to find them.
- Two jobs, two deployments:

| Job | Models |
| --- | --- |
| Speech to text | `gpt-4o-transcribe`, `gpt-4o-mini-transcribe`, `gpt-4o-transcribe-diarize` |
| Text to speech | `gpt-4o-tts`, `gpt-4o-mini-tts` |

- Availability depends on region, version, deployment type, and quota. The lab uses `gpt-4o-mini-tts` and `gpt-4o-mini-transcribe` in **East US 2**.
- Code passes the **deployment name** as `model`. It can differ from the model name.

![Discover > Models searched for speech: gpt-4o-mini-transcribe, gpt-4o-transcribe-diarize, and gpt-4o-transcribe for speech to text; tts-hd, gpt-4o-mini-tts, and tts for text to speech.](images/02-model-catalog.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-audio-apps/2-deploy-multimodal-model?pivots=text) (CC BY 4.0).

## Lab: deploy the models and set up both apps

Lab: [Generate and transcribe speech](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/03-gen-ai-speech.html).

1. **Discover > Models**, search `gpt-4o-mini-tts`, and deploy it with the default settings.
2. **Build > Deployments > Deploy a base model**, search `gpt-4o-mini-transcribe`, and deploy it the same way.
3. Open each deployment on the **Deployments** page and copy its **Endpoint** and deployment name.

The starters are [`generate-speech.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/03-gen-ai-speech/Python/generate-speech/generate-speech.py) and [`transcribe-speech.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/03-gen-ai-speech/Python/transcribe-speech/transcribe-speech.py).

```bash
# Start in the generate-speech folder; transcribe-speech uses the same packages
cd mslearn-ai-language/Labfiles/03-gen-ai-speech/Python/generate-speech
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, playsound3, azure-identity, openai
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`, one in each folder:

```dotenv
# Bare Azure OpenAI endpoint: not the project URL, and no /openai/v1/
MODEL_ENDPOINT=https://{resource}.openai.azure.com/
# Deployment name: gpt-4o-mini-tts in generate-speech, gpt-4o-mini-transcribe in transcribe-speech
MODEL_NAME=gpt-4o-mini-tts
```

The code is in [03 Transcribe speech](03-transcribe-speech.md#lab-transcribe-speechwav) and [04 Synthesize speech](04-generate-speech.md#lab-save-the-speech-file).

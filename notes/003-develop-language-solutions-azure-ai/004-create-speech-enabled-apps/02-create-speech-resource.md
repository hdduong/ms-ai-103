# 02 Azure Speech in Foundry Tools

[Azure Speech in Foundry Tools](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/2-create-speech-service?pivots=text)

- Azure Speech in Foundry Tools is speech to text and text to speech on a Foundry resource. Examples: transcribe recorded calls, or read messages aloud.
- Python package: `azure-cognitiveservices-speech`.
- Every call starts from a `SpeechConfig`, which holds the endpoint and the credential.
- The Learn samples pass a key. The lab passes an Entra credential with `token_credential=`.
- The lab endpoint is the Cognitive Services host, not the project URL.

![Azure Speech: speech to text and text to speech.](images/02-speech-tasks.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/2-create-speech-service?pivots=text) (CC BY 4.0).

```python
import azure.cognitiveservices.speech as speech_sdk

# Key-based config, as in the Learn sample
speech_config = speech_sdk.SpeechConfig(
    subscription="<foundry-key>",
    endpoint="https://{resource}.cognitiveservices.azure.com/",
)
```

## Lab: set up the voice mail app

Lab: [Create a voice mail app](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/04-azure-speech.html). Starter: [`voice-mail.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/04-azure-speech/Python/voice-mail/voice-mail.py) has a menu: **1** record a greeting, **2** transcribe the files in `messages/`, **3** exit.

```bash
# Work in the starter folder for this lab
cd mslearn-ai-language/Labfiles/04-azure-speech/Python/voice-mail
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, playsound3, azure-identity, azure-cognitiveservices-speech==1.48.2
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`:

```dotenv
# Cognitive Services endpoint of the Foundry resource
FOUNDRY_ENDPOINT=https://{resource}.cognitiveservices.azure.com/
```

In `voice-mail.py`, add the imports, then this under **Create speech_config using Entra ID authentication**:

```python
from azure.identity import DefaultAzureCredential
import azure.cognitiveservices.speech as speech_sdk

# Entra credential instead of a key; the menu functions reuse this config
credential = DefaultAzureCredential()
speech_config = speech_sdk.SpeechConfig(
    token_credential=credential,
    endpoint=foundry_endpoint,
)
```

The two menu functions are in [03](03-speech-to-text.md#lab-transcribe-the-messages) and [04](04-text-to-speech.md#lab-record-the-greeting).

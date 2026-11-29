# 02 Translation in Microsoft Foundry

[Translation in Microsoft Foundry](https://learn.microsoft.com/en-us/training/modules/translate-text-speech/2-translation-foundry?pivots=text)

- A general model can translate a sentence. A product that must cover many languages uses a Foundry Tools service.
- **Azure Translator**: text, a wide language list, and custom translation models.
- **Azure Speech**: speech to text in another language, and speech to speech, including several target languages from one recognition.
- Both use the Foundry resource endpoint and have SDKs. The lab endpoint is `https://{resource}.cognitiveservices.azure.com/`.

![Azure Translator for text, Azure Speech for speech translation.](images/02-translation.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/translate-text-speech/2-translation-foundry?pivots=text) (CC BY 4.0).

## Lab: set up both translators

Lab: [Translate text and speech](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/07-translation.html). Starters: [`translate-text.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/07-translation/Python/translators/translate-text.py) and [`translate-speech.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/07-translation/Python/translators/translate-speech.py).

```bash
# Both apps share one folder and one environment
cd mslearn-ai-language/Labfiles/07-translation/Python/translators
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-identity, azure-ai-translation-text==1.0.1, azure-cognitiveservices-speech==1.48.2
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`:

```dotenv
# Cognitive Services endpoint of the Foundry resource
FOUNDRY_ENDPOINT=https://{resource}.cognitiveservices.azure.com/
```

The text app is in [03](03-azure-translator.md#lab-pick-a-target-then-translate) and the speech app is in [04](04-speech-translation.md#lab-translate-into-french-spanish-and-hindi).

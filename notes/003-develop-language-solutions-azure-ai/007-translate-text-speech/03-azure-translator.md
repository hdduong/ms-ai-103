# 03 Translate text

[Translate text](https://learn.microsoft.com/en-us/training/modules/translate-text-speech/3-azure-translator?pivots=text)

- `TextTranslationClient` takes the resource endpoint, or a region plus a key. The lab uses Entra.
- `get_supported_languages(scope="translation")` lists the target codes.
- `translate` detects the source language unless you set it, and one call can target several languages.
- **Transliteration** changes the script, not the language. Japanese `Jpan` to Latin `Latn`.
- The calls below follow `azure-ai-translation-text==1.0.1`, the version the lab pins in [02](02-translation-in-foundry.md#lab-set-up-both-translators).

```python
from azure.ai.translation.text import TextTranslationClient
from azure.ai.translation.text.models import InputTextItem
from azure.identity import DefaultAzureCredential

# Entra credential and the resource endpoint
client = TextTranslationClient(
    credential=DefaultAzureCredential(),
    endpoint="https://{resource}.cognitiveservices.azure.com/",
)
# One input, two target languages, source detected automatically
results = client.translate(
    body=[InputTextItem(text="Hola")],
    to_language=["fr", "en"],
)
for item in results:
    source = item.detected_language.language
    for translated in item.translations:
        print(source, translated.to, translated.text)

# Same language, different script: Japanese characters to Latin letters
client.transliterate(
    body=[InputTextItem(text="こんにちは")],
    language="ja",
    from_script="Jpan",
    to_script="Latn",
)
```

## Lab: pick a target, then translate

In `translate-text.py`, add the imports and create `client` as above with `endpoint=foundry_endpoint`. Then add this under **Choose target language**:

```python
# Ask for a target code until it is one the service supports
languagesResponse = client.get_supported_languages(scope="translation")
print("{} languages supported.".format(len(languagesResponse.translation)))
print("Enter a target language code for translation (for example, 'en'):")
targetLanguage = "xx"
supportedLanguage = False
while supportedLanguage == False:
    targetLanguage = input()
    if targetLanguage in languagesResponse.translation.keys():
        supportedLanguage = True
    else:
        print("{} is not a supported language.".format(targetLanguage))
```

Then this under **Translate text**:

```python
# Translate each line into the chosen language until the user types quit
inputText = ""
while inputText.lower() != "quit":
    inputText = input("Enter text to translate ('quit' to exit):")
    if inputText != "quit":
        input_text_elements = [InputTextItem(text=inputText)]
        translationResponse = client.translate(body=input_text_elements, to_language=[targetLanguage])
        translation = translationResponse[0] if translationResponse else None
        if translation:
            # detected_language is what the service decided the input was
            sourceLanguage = translation.detected_language
            for translated_text in translation.translations:
                print(f"'{inputText}' was translated from {sourceLanguage.language} to {translated_text.to} as '{translated_text.text}'.")
```

Run `python translate-text.py`. Enter `xx` to see a rejected code, then `fr`. Translate `This is a test` and `C'est un test`. Each line shows the detected source language and the translation.

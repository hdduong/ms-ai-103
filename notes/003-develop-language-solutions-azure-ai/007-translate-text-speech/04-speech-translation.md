# 04 Translate speech

[Translate speech](https://learn.microsoft.com/en-us/training/modules/translate-text-speech/4-speech-translation?pivots=text)

- `SpeechTranslationConfig` is a `SpeechConfig` plus a source locale and one or more targets.
- `add_target_language` takes a language code (`fr`), not a locale (`fr-FR`).
- `TranslationRecognizer` returns `result.text` (the source transcript) and `result.translations` (target code to text).
- To **speak** each translation, use a separate `SpeechSynthesizer` with a voice per language.
- For **one** target, set `translation_cfg.voice_name` and handle the `synthesizing` event to get the spoken audio without a second synthesizer.

```python
import azure.cognitiveservices.speech as speech_sdk
from azure.identity import DefaultAzureCredential

credential = DefaultAzureCredential()
# Speech endpoint plus the languages: English in, French and Japanese out
translation_cfg = speech_sdk.translation.SpeechTranslationConfig(
    token_credential=credential,
    endpoint="https://{resource}.cognitiveservices.azure.com/",
)
translation_cfg.speech_recognition_language = "en-US"
translation_cfg.add_target_language("fr")
translation_cfg.add_target_language("ja")
# Listen to the default microphone
audio_cfg = speech_sdk.AudioConfig(use_default_microphone=True)
translator = speech_sdk.translation.TranslationRecognizer(
    translation_config=translation_cfg,
    audio_config=audio_cfg,
)
# One utterance in, one translation per target out
result = translator.recognize_once_async().get()
for code, text in result.translations.items():
    print(code, text)
```

## Lab: translate into French, Spanish, and Hindi

In `translate-speech.py`, add the imports (`DefaultAzureCredential` and `azure.cognitiveservices.speech as speech_sdk`). Then fill the four commented sections. This version is complete from recognition to playback:

```python
# Configure translation: US English in, three targets out
credential = DefaultAzureCredential()
translation_cfg = speech_sdk.translation.SpeechTranslationConfig(
    token_credential=credential,
    endpoint=foundry_endpoint,
)
translation_cfg.speech_recognition_language = 'en-US'
translation_cfg.add_target_language('fr')
translation_cfg.add_target_language('es')
translation_cfg.add_target_language('hi')
audio_in_cfg = speech_sdk.AudioConfig(use_default_microphone=True)
translator = speech_sdk.translation.TranslationRecognizer(
    translation_config=translation_cfg,
    audio_config=audio_in_cfg,
)

# Configure speech for synthesis of translations: one voice per target
speech_cfg = speech_sdk.SpeechConfig(token_credential=credential, endpoint=foundry_endpoint)
voices = {
    "fr": "fr-FR-HenriNeural",
    "es": "es-ES-ElviraNeural",
    "hi": "hi-IN-MadhurNeural",
}

# Translate user speech: one utterance from the microphone
print("Speak now...")
translation_results = translator.recognize_once_async().get()
print(f"Translating '{translation_results.text}'")

# Print and speak the translation results through the default speaker
translations = translation_results.translations
for translation_language in translations:
    print(f"{translation_language}: '{translations[translation_language]}'")
    speech_cfg.speech_synthesis_voice_name = voices.get(translation_language)
    audio_out_cfg = speech_sdk.audio.AudioOutputConfig(use_default_speaker=True)
    speech_synthesizer = speech_sdk.SpeechSynthesizer(speech_cfg, audio_out_cfg)
    speak = speech_synthesizer.speak_text_async(translations[translation_language]).get()
    if speak.reason != speech_sdk.ResultReason.SynthesizingAudioCompleted:
        print(speak.reason)
```

Run `python translate-speech.py` and say a short English sentence. It prints and speaks the French, Spanish, and Hindi translations.

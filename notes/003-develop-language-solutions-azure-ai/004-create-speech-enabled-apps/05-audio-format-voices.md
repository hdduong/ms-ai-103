# 05 Configure audio format and voices

[Configure audio format and voices](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/5-audio-format-voices?pivots=text)

- Both settings live on `SpeechConfig`. Set them before you create the synthesizer.
- **Format** is file type, sample rate, and bit depth.
- **Voice** names are locale, person, and model, for example `en-US-Brian:DragonHDLatestNeural`. The lab greeting uses `en-US-Serena:DragonHDLatestNeural`.
- HD voices are in fewer regions than standard neural voices such as `en-US-AriaNeural`.

```python
# 24 kHz, 16-bit, mono PCM in a RIFF (wav) container
speech_config.set_speech_synthesis_output_format(
    speech_sdk.SpeechSynthesisOutputFormat.Riff24Khz16BitMonoPcm
)
# The voice every later synthesis uses
speech_config.speech_synthesis_voice_name = "en-US-Brian:DragonHDLatestNeural"
```

Full lists: [output formats](https://learn.microsoft.com/python/api/azure-cognitiveservices-speech/azure.cognitiveservices.speech.speechsynthesisoutputformat) and [voices](https://learn.microsoft.com/azure/ai-services/speech-service/language-support?tabs=tts).

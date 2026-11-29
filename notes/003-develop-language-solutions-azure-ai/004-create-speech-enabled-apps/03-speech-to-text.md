# 03 Use the Speech to Text API

[Use the Speech to Text API](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/3-speech-to-text?pivots=text)

- `SpeechConfig` is the connection. `AudioConfig` is the source: a file, or the default microphone if you omit it.
- `SpeechRecognizer` does the work. `recognize_once_async().get()` waits for one utterance.
- Check `result.reason`. `RecognizedSpeech` means `result.text` is the transcript.

![Speech to text: SpeechConfig (location and key) and AudioConfig (microphone or file) feed a SpeechRecognizer. RecognizeOnceAsync returns Duration, OffsetInTicks, Properties, Reason (RecognizedSpeech, NoMatch, or Cancelled), ResultId, and Text.](images/03-speech-to-text.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/3-speech-to-text?pivots=text) (CC BY 4.0).

```python
# Read from a wav file instead of the microphone
audio_config = speech_sdk.audio.AudioConfig(filename="audio.wav")
recognizer = speech_sdk.SpeechRecognizer(
    speech_config=speech_config,
    audio_config=audio_config,
)
# Wait for one recognized utterance
result = recognizer.recognize_once_async().get()
if result.reason == speech_sdk.ResultReason.RecognizedSpeech:
    print(result.text)
else:
    # NoMatch or Canceled: print why
    print(result.reason)
```

## Lab: transcribe the messages

In `voice-mail.py`, the `transcribe_messages` function already loops over the `.wav` files in `messages/` and sets `file_path`. Add this under **Transcribe the audio file**:

```python
# Point the recognizer at this message file
audio_config = speech_sdk.audio.AudioConfig(filename=file_path)
speech_recognizer = speech_sdk.SpeechRecognizer(
    speech_config=speech_config,
    audio_config=audio_config,
)
# Transcribe the file and report failures
result = speech_recognizer.recognize_once_async().get()
if result.reason == speech_sdk.ResultReason.RecognizedSpeech:
    print(f"Transcription: {result.text}")
else:
    print("Error transcribing message: {}".format(result.reason))
```

Run `python voice-mail.py` and choose **2**. It plays and transcribes `message_1.wav` and `message_2.wav`.

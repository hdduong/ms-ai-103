# 04 Use the Text to Speech API

[Use the Text to Speech API](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/4-text-to-speech?pivots=text)

- `AudioOutputConfig` is the destination: `use_default_speaker=True` plays it, `filename=` writes a wav.
- `SpeechSynthesizer` does the work. `speak_text_async(text).get()` waits for the audio.
- Success is `SynthesizingAudioCompleted`. `Canceled` plus `cancellation_details` explains a failure.

![Text to speech: SpeechConfig and AudioConfig (speaker or file) feed a SpeechSynthesizer. SpeakTextAsync returns AudioData, Properties, Reason (SynthesizingAudioCompleted or Cancelled), and ResultId.](images/04-text-to-speech.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/4-text-to-speech?pivots=text) (CC BY 4.0).

```python
# Play through the default speaker
audio_config = speech_sdk.audio.AudioOutputConfig(use_default_speaker=True)
synthesizer = speech_sdk.SpeechSynthesizer(
    speech_config=speech_config,
    audio_config=audio_config,
)
# Wait until the text is spoken
result = synthesizer.speak_text_async("My voice is my password!").get()
if result.reason == speech_sdk.ResultReason.SynthesizingAudioCompleted:
    print("Speech synthesized")
elif result.reason == speech_sdk.ResultReason.Canceled:
    # Why it failed, such as a bad voice name or an auth error
    print(result.cancellation_details.reason)
```

## Lab: record the greeting

In `voice-mail.py`, the `record_greeting` function already asks for `greeting_message`. Add this under **Synthesize the greeting message to an audio file**:

```python
# Write the greeting to a wav file instead of the speaker
output_file = "greeting.wav"
audio_config = speech_sdk.audio.AudioOutputConfig(filename=output_file)
# HD voice; not every region has it
speech_config.speech_synthesis_voice_name = "en-US-Serena:DragonHDLatestNeural"
speech_synthesizer = speech_sdk.SpeechSynthesizer(
    speech_config=speech_config,
    audio_config=audio_config,
)
result = speech_synthesizer.speak_text_async(greeting_message).get()
# Report success, or why there is no usable greeting
if result.reason == speech_sdk.ResultReason.SynthesizingAudioCompleted:
    print(f"Greeting recorded and saved to {output_file}")
elif result.reason == speech_sdk.ResultReason.Canceled:
    print("Error recording greeting:", result.cancellation_details.error_details)
```

Run `python voice-mail.py`, choose **1**, and enter `Hi. The person you called is not available right now. Leave a message.` Play `greeting.wav`. If it was canceled because the HD voice is not available in your region, set a standard neural voice such as `en-US-AriaNeural` and run it again.

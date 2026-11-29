# 04 Synthesize speech

[Synthesize speech](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-audio-apps/3b-develop-speech-app?pivots=text)

- Text to speech with a `gpt-4o-tts` or `gpt-4o-mini-tts` deployment, through the same `AzureOpenAI` client as [03](03-transcribe-speech.md).
- `voice` is an OpenAI voice name such as `alloy`. `instructions` sets the tone.
- The output format defaults to **MP3**. Pass `response_format="wav"` when you need a real WAV file. Naming a file `.wav` does not convert it.

## Lab: save the speech file

In `generate-speech.py`, the starter sets `speech_file_path = Path(__file__).parent / "speech.mp3"`. Create the client the same way as in [03](03-transcribe-speech.md#lab-transcribe-speechwav), with `MODEL_NAME` set to the TTS deployment. Then add this under **Generate speech and save to file**:

```python
# Stream the generated audio straight to disk
with client.audio.speech.with_streaming_response.create(
    model=model_deployment,  # gpt-4o-mini-tts deployment name
    voice="alloy",
    input="My voice is my passport!",
    instructions="Speak in a serious tone.",
) as response:
    # Default format is MP3, which matches the starter's speech.mp3
    response.stream_to_file(speech_file_path)
```

Run `python generate-speech.py`. It saves and plays `speech.mp3`. The Learn sample writes `output_speech.wav` without `response_format`, so that file actually holds MP3 bytes.

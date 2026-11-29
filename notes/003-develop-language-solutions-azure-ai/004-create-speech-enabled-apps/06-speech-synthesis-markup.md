# 06 Use Speech Synthesis Markup Language

[Use Speech Synthesis Markup Language](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/6-speech-synthesis-markup?pivots=text)

SSML is XML that controls how text is spoken. Plain `speak_text_async` cannot do these:

- `mstts:express-as` sets a speaking style such as cheerful or excited
- `break` inserts a pause or silence
- `phoneme` forces a pronunciation, such as SQL as "sequel"
- prosody changes pitch, timbre, and rate
- `say-as` reads a string as a date, time, or phone number
- audio inserts a recording or background sound

```xml
<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis"
       xmlns:mstts="https://www.w3.org/2001/mstts" xml:lang="en-US">
  <voice name="en-US-AriaNeural">
    <mstts:express-as style="cheerful">I say tomato</mstts:express-as>
  </voice>
  <voice name="en-US-GuyNeural">
    I say <phoneme alphabet="sapi" ph="t ao m ae t ow">tomato</phoneme>.
    <break strength="weak"/>Lets call the whole thing off!
  </voice>
</speak>
```

That is a two-voice dialog: Aria cheerfully, then Guy with a forced pronunciation and a short pause.

```python
# SSML goes to speak_ssml_async, not speak_text_async
result = synthesizer.speak_ssml_async(ssml).get()
```

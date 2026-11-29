# 03 Explore the AI Voice Live client library for Python

[Explore the AI Voice Live client library for Python](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/3-voice-live-sdk?pivots=text)

- Package `azure-ai-voicelive`. The async client is `azure.ai.voicelive.aio.connect`, which opens the WebSocket and closes it when the block ends.
- Auth is an `AzureKeyCredential`, or an Entra credential from `azure.identity.aio`.
- The app loops over server events and reacts to each type.

```python
import asyncio
from azure.ai.voicelive.aio import connect
from azure.ai.voicelive.models import ServerEventType
from azure.identity.aio import DefaultAzureCredential

async def main():
    # Open a session against a model; the block closes the socket
    async with connect(
        endpoint="https://{resource}.cognitiveservices.azure.com/",
        credential=DefaultAzureCredential(),
        model="gpt-4o",
    ) as connection:
        # React to each server event as it arrives
        async for event in connection:
            if event.type == ServerEventType.SESSION_UPDATED:
                print("Session ready:", event.session.id)
            elif event.type == ServerEventType.ERROR:
                print("Error:", event.error.message)

asyncio.run(main())
```

| Event | What the app does |
| --- | --- |
| `SESSION_UPDATED` | Session is configured. Start the microphone |
| `INPUT_AUDIO_BUFFER_SPEECH_STARTED` | The user started talking. Stop playback so they can interrupt |
| `RESPONSE_AUDIO_DELTA` | A chunk of the agent's voice. Queue it for the speaker |
| `RESPONSE_DONE` | The response finished |
| `ERROR` | Show the error |

The microphone callback base64-encodes PCM and calls `connection.input_audio_buffer.append`. Clearing the playback queue is how the app handles an interruption. The Learn sample imports `connect` from `azure.ai.voicelive`; the lab and the async reference use `azure.ai.voicelive.aio`.

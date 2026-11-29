# 04 Create a Voice Live agent

[Create a Voice Live agent](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/3b-voice-live-agent?pivots=text)

- Connecting to a **model** means the session code owns the instructions. Connecting to an **agent** means the instructions, tools, and voice settings stay on the agent, and the client only says which agent.
- Use the agent form when several voice experiences or business rules share one app.
- In the agent playground, turn on **voice mode**. The **Configuration** pane sets language, voice activity detection, audio enhancement, the voice with its tone and rate, an interim spoken response while the model works, and an avatar.

![Agent playground with Voice mode on: Configuration pane with speech input language, Ava Dragon HD Latest voice, interim response, and avatar.](images/04-voice-mode.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/3b-voice-live-agent?pivots=text) (CC BY 4.0).

An agent created in code stores its Voice Live settings in metadata. One metadata value holds 512 characters, so the JSON is split across `microsoft.voice-live.configuration`, `.1`, `.2`, and so on:

```python
import json
from azure.ai.projects.models import PromptAgentDefinition

# Voice, transcription, turn detection, and audio cleanup for the session
voice_live_config = {"session": {
    "voice": {"name": "en-US-Ava:DragonHDLatestNeural", "type": "azure-standard"},
    "turn_detection": {"type": "azure_semantic_vad"},
    "input_audio_noise_reduction": {"type": "azure_deep_noise_suppression"},
}}

def chunk_config(config_json: str, limit: int = 512) -> dict:
    # First 512 characters under the base key, the rest under .1, .2, ...
    metadata = {"microsoft.voice-live.configuration": config_json[:limit]}
    remaining, n = config_json[limit:], 1
    while remaining:
        metadata[f"microsoft.voice-live.configuration.{n}"] = remaining[:limit]
        remaining, n = remaining[limit:], n + 1
    return metadata

# Save an agent version that carries its own Voice Live settings
agent = project_client.agents.create_version(
    agent_name="chat-agent",
    definition=PromptAgentDefinition(model="gpt-4.1", instructions="You are a helpful assistant."),  # deployment name
    metadata=chunk_config(json.dumps(voice_live_config)),
)
```

## Lab: connect the session to the agent

Lab: [Develop a Voice Live agent](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/06-voice-live-agent.html). Create the agent in the portal and turn on voice mode. Starter: [`chat-client.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/06-voice-live/Python/chat-client/chat-client.py).

```bash
# Work in the starter folder for this lab
cd mslearn-ai-language/Labfiles/06-voice-live/Python/chat-client
python -m venv labenv
labenv\Scripts\activate
# requirements.txt has dotenv, aiohttp, pyaudio; the SDKs are pinned here
pip install -r requirements.txt azure-identity azure-ai-voicelive==1.2.0b4 --pre azure-ai-projects==2.0.0b4
# Sign in so the credential can use your account
az login
```

`.env`:

```dotenv
# Resource endpoint: the project endpoint without /api/projects/<name>
AZURE_VOICELIVE_ENDPOINT=https://{resource}.services.ai.azure.com
# Project that holds the agent
AZURE_VOICELIVE_PROJECT_NAME=<project-name>
# Despite the name, the agent's NAME exactly as saved, not an ID
AZURE_VOICELIVE_AGENT_ID=chat-agent
```

The starter builds the agent reference from the last two values and keeps the endpoint separate:

```python
# Starter lines: the agent is identified by name and project
endpoint = os.environ.get("AZURE_VOICELIVE_ENDPOINT")
agent_name = os.environ.get("AZURE_VOICELIVE_AGENT_ID")
project_name = os.environ.get("AZURE_VOICELIVE_PROJECT_NAME")
agent_config = AgentConfig({"agent_name": agent_name, "project_name": project_name})
```

In the `VoiceAssistant.start` method, add the five steps:

```python
# STEP 1: open the session against the saved agent
async with connect(
    endpoint=self.endpoint,
    credential=self.credential,
    api_version="2026-01-01-preview",
    agent_config=self.agent_config,
) as connection:
    self.connection = connection
    # STEP 2: microphone and speaker handling
    self.audio_processor = AudioProcessor(connection)
    # STEP 3: audio formats, turn detection, noise and echo handling
    await self.setup_session()
    # STEP 4: start playback so replies can be heard
    self.audio_processor.start_playback()
    # STEP 5: handle speech in, audio out, and interruptions until Ctrl+C
    await self.process_events()
```

Run `python chat-client.py`, wait for "Ready! Start speaking...", talk to the agent, and press Ctrl+C to stop. The lab text writes the agent name as both `chat-agent` and `Chat-Agent`; use the name exactly as saved.

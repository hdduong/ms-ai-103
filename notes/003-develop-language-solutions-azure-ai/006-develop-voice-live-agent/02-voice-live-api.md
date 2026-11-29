# 02 Explore the Azure Voice Live API

[Explore the Azure Voice Live API](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/2-voice-live-api?pivots=text)

- Voice Live is a **WebSocket** for a live voice conversation: recognition, synthesis, avatar video, and audio processing in one session.
- Messages are JSON events. **Client events** go up; **server events** come down.
- Audio formats include **PCM16** and **G.711**. Noise reduction and echo cancellation are built in. Voices can be OpenAI or Azure voices. An avatar uses **WebRTC**.
- Entra auth: give the user or managed identity **Cognitive Services User** and **Foundry User** (formerly Azure AI User). Token scope `https://ai.azure.com/.default`, or the older `https://cognitiveservices.azure.com/.default`, sent as `Authorization: Bearer <token>`. See [Voice Live credentials](https://learn.microsoft.com/azure/ai-services/speech-service/voice-live-how-to#credentials).
- Key auth: an `api-key` header on the handshake (not available in a browser), or an `api-key` query parameter.

Two endpoints, same path. An agent connection adds `agent_id` and `project_id`; a model connection adds `model`:

```text
Agent:  wss://<resource>.services.ai.azure.com/voice-live/realtime?api-version=2025-10-01
Model:  wss://<resource>.cognitiveservices.azure.com/voice-live/realtime?api-version=2025-10-01
```

The usual first message is `session.update`. The server confirms with `session.updated`:

```json
{
  "type": "session.update",
  "session": {
    "modalities": ["text", "audio"],
    "voice": {"type": "openai", "name": "alloy"},
    "instructions": "You are a helpful assistant. Be concise and friendly.",
    "input_audio_format": "pcm16",
    "output_audio_format": "pcm16",
    "turn_detection": {"type": "azure_semantic_vad", "silence_duration_ms": 500},
    "input_audio_noise_reduction": {"type": "azure_deep_noise_suppression"},
    "input_audio_echo_cancellation": {"type": "server_echo_cancellation"}
  }
}
```

| Client events | Server events |
| --- | --- |
| `session.update`: change session settings | `session.updated`: settings applied |
| `input_audio_buffer.append`: send audio | `conversation.item.created`: new item in the conversation |
| `response.create`: ask for a response | `response.done`: response finished |

`session.avatar.connect` sends the client's WebRTC offer for an avatar.

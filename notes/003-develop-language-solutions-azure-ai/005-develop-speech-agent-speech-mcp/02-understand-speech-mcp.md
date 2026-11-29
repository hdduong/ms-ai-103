# 02 Understand the Azure Speech MCP server

[Understand the Azure Speech MCP server](https://learn.microsoft.com/en-us/training/modules/develop-speech-agent-speech-mcp/02-understand-speech-mcp?pivots=text)

- Same MCP pattern as [module 002](../002-develop-text-analysis-agent-language-mcp/02-understand-language-mcp.md): the agent discovers the tools and picks one from the descriptions. You do not route.
- Audio does not travel inside the chat. The server needs an **Azure Storage** blob container.
  - Text to speech writes the file to the container, and the agent replies with a link.
  - Speech to text reads a public URL, or a blob URL with a SAS token.
- The connection stores the resource key and a **SAS URL** with read, add, create, write, and list. Treat the SAS URL as a secret: shortest expiry, one container, never in instructions or code.
- You need **Storage Blob Data Contributor** on the storage account. If the tool is missing from the catalog, the Foundry resource is in an unsupported region.

| Tool | Input | Output |
| --- | --- | --- |
| Speech to text (Recognize) | WAV, MP3, OGG, FLAC, MP4, M4A, AAC, and similar | A transcript. Options include language, phrase hints, and profanity filtering |
| Text to speech (Synthesize) | Text, plus a voice such as `en-US-JennyNeural` or `en-GB-SoniaNeural` | An audio file such as WAV or MP3 |

The remote server URL from the lab:

```text
https://{foundry-resource-name}.cognitiveservices.azure.com/speech/mcp?api-version=2025-11-15-preview
```

## Lab: create the storage container

Lab: [Build a speech agent](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/05-azure-speech-mcp.html). Before the agent:

1. Create a Storage account and a container named **files**.
2. On the container's **...** menu, **Generate SAS** with read, add, create, write, and list permissions, expiring tomorrow.
3. Copy the SAS URL. It goes in the tool connection in [03](03-connect-use-speech-mcp.md#lab-connect-the-tool-and-test-it).

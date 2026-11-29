# 03 Connect and use the Speech MCP server with an agent

[Connect and use the Speech MCP server with an agent](https://learn.microsoft.com/en-us/training/modules/develop-speech-agent-speech-mcp/03-connect-use-speech-mcp?pivots=text)

- The connection holds the endpoint, the resource key, and the blob container SAS URL. The agent references it by name.
- The agent's reply to a synthesis request is a link to the audio file in the container.

![Connect the Azure Speech MCP Server tool: Name, Remote MCP Server endpoint, foundry-resource-name parameter, key-based authentication, and X-Blob-Container-Url.](images/03-speech-tool-config.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-speech-agent-speech-mcp/03-connect-use-speech-mcp?pivots=text) (CC BY 4.0). Its endpoint placeholder shows an older `api-version`; use `2025-11-15-preview` from the lab.

The same connection from code:

```python
from azure.ai.projects.models import MCPTool, PromptAgentDefinition

# The saved connection holds the key and X-Blob-Container-Url
mcp_tool = MCPTool(
    server_label="azure-speech",
    server_url="https://{foundry-resource-name}.cognitiveservices.azure.com/speech/mcp?api-version=2025-11-15-preview",
    project_connection_id="<speech-connection-name>",
    require_approval="never",  # same as "Always approve all Azure Speech MCP Server tools"
)
# Save an agent version whose only tool is Azure Speech
agent = project_client.agents.create_version(
    agent_name="speech-agent",
    definition=PromptAgentDefinition(
        model="gpt-4.1",  # deployment name
        instructions="You are an AI agent that uses the Azure AI Speech tool to transcribe and generate speech.",
        tools=[mcp_tool],
    ),
)
```

## Lab: connect the tool and test it

From the [speech agent lab](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/05-azure-speech-mcp.html).

1. Create the agent `speech-agent` with the instructions `You are an AI agent that uses the Azure AI Speech tool to transcribe and generate speech.` and save.
2. **Tools > Tools tab > Connect a tool > Catalog > Azure Speech MCP Server**:

| Field | Value |
| --- | --- |
| Name | Any unique name |
| Remote MCP Server endpoint | `https://{foundry-resource-name}.cognitiveservices.azure.com/speech/mcp?api-version=2025-11-15-preview` |
| Parameters | `foundry-resource-name`: your Foundry resource name |
| Authentication | Key-based, `Ocp-Apim-Subscription-Key` = the project API key |
| X-Blob-Container-Url | The SAS URL from [02](02-understand-speech-mcp.md#lab-create-the-storage-container) |

3. On the connection's details page, **Use in an agent > speech-agent**.
4. In the playground, send `Generate "To be or not to be, that is the question." as speech`. Approve with **Always approve all Azure Speech MCP Server tools**, then open the returned link and play it.
5. Send `Transcribe the file at https://microsoftlearning.github.io/mslearn-ai-language/Labfiles/05-speech-tool/speech_1.wav`. If a guardrail blocks it, use `speech_2.wav`.

## Lab client: ask the speech agent

Starter: [`speech-client.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/05-speech-tool/Python/speech-client/speech-client.py). Same packages and code shape as the [Language agent client](../002-develop-text-analysis-agent-language-mcp/03-connect-use-language-mcp.md#lab-client-ask-text-analysis-agent).

```bash
# Work in the starter folder for this lab
cd mslearn-ai-language/Labfiles/05-speech-tool/Python/speech-client
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-identity, azure-ai-projects==2.0.0b4, openai<3, httpx
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`:

```dotenv
# Project endpoint from the project home page, including /api/projects/<name>
FOUNDRY_ENDPOINT=https://{resource}.services.ai.azure.com/api/projects/<project-name>
# The saved agent's name; case-sensitive
AGENT_NAME=speech-agent
```

In `speech-client.py`, after creating `project_client` and `openai_client` as in module 002, add this under **Use the agent to get a response**:

```python
prompt = input("User prompt: ")
# Run the saved agent; it picks recognize or synthesize itself
response = openai_client.responses.create(
    input=[{"role": "user", "content": prompt}],
    extra_body={"agent_reference": {"name": agent_name, "type": "agent_reference"}},
)
print(f"{agent_name}: {response.output_text}")
```

- `Synthesize "Better a witty fool, than a foolish wit!" as speech using the voice "en-GB-SoniaNeural".` returns a link. Open it and play the file.
- `Transcribe https://microsoftlearning.github.io/mslearn-ai-language/Labfiles/05-speech-tool/speech_2.wav` returns the transcript.
- An empty answer means the tool still needs approval. Approve it in the playground (step 4) and run the client again.

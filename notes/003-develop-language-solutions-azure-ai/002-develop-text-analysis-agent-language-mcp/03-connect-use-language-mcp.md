# 03 Connect and use the Language MCP server with an agent

[Connect and use the Language MCP server with an agent](https://learn.microsoft.com/en-us/training/modules/develop-text-analysis-agent-language-mcp/03-connect-use-language-mcp?pivots=text)

- The tool is a **project connection**. It stores the server URL and the Language key, so the key never goes in the agent or the code.
- The agent references that connection. With `require_approval="always"`, the first response is an approval request, not the answer.

![Select a tool, Catalog tab, with Azure Language in Foundry Tools highlighted.](images/03-language-tool-catalog.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/develop-text-analysis-agent-language-mcp/03-connect-use-language-mcp?pivots=text) (CC BY 4.0).

The same connection from code. `project_connection_id` is the connection's name; Foundry takes the endpoint and key from it.

```python
from azure.ai.projects.models import MCPTool, PromptAgentDefinition

# Point the tool at the saved connection that holds the Language key
mcp_tool = MCPTool(
    server_label="azure-language",
    server_url="https://{foundry-resource-name}.cognitiveservices.azure.com/language/mcp?api-version=2025-11-15-preview",
    project_connection_id="<language-connection-name>",
    require_approval="never",  # the lab's "Always auto-approve all tools"
)
# Save an agent version whose only tool is Azure Language
agent = project_client.agents.create_version(
    agent_name="Text-Analysis-Agent",
    definition=PromptAgentDefinition(
        model="gpt-4.1",  # deployment name
        instructions="You are an AI agent that assists users by helping them analyze text. Use the Azure Language tool to perform text analysis tasks.",
        tools=[mcp_tool],
    ),
)
```

Keep `require_approval="always"` only if the client answers each `mcp_approval_request`, as in [path 002 module 003 lesson 04](../../002-develop-ai-agents-azure/003-connect-agent-to-mcp-tools/04-use-azure-ai-agents-with-mcp.md#lab-remote-microsoft-learn-mcp).

## Lab: connect the tool and approve it

Lab: [Build a text analysis agent](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/02-language-agent.html).

1. Create the agent `Text-Analysis-Agent` with the instructions `You are an AI agent that assists users by helping them analyze text.` and save.
2. **Tools > Tools tab > Connect a tool > Catalog > Azure Language in Foundry Tools**:

| Field | Value |
| --- | --- |
| Name | Any unique name |
| Remote MCP Server endpoint | `https://{foundry-resource-name}.cognitiveservices.azure.com/language/mcp?api-version=2025-11-15-preview` |
| Parameters | `foundry-resource-name`: your Foundry resource name |
| Authentication | Key-based, `Ocp-Apim-Subscription-Key` = the project API key |

3. On the connection's details page, **Use in an agent > Text-Analysis-Agent**. Check the tool is in the agent's tool list.
4. Change the instructions to add `Use the Azure Language tool to perform text analysis tasks.` and save.
5. Ask it to identify the PII in an article and redact it. Approve with **Always approve all Azure Language in Foundry Tools tools**, then check **Logs** for the tool call.
6. **Tools > the Language tool > Configure**: set **Approval setting for tools in this MCP server for this agent** to **Always auto-approve all tools** and save. The Python client below has no approval handling and depends on this.

## Lab client: ask Text-Analysis-Agent

Starter: [`text-agent.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/02-language-agent/Python/text-agent/text-agent.py).

```bash
# Work in the starter folder for this lab
cd mslearn-ai-language/Labfiles/02-language-agent/Python/text-agent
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
AGENT_NAME=Text-Analysis-Agent
```

In `text-agent.py`, add the imports, then the code under **Get project client**, **Get an OpenAI client**, and **Use the agent to get a response**:

```python
from azure.identity import DefaultAzureCredential
from azure.ai.projects import AIProjectClient

# Connect to the project with your az login identity
project_client = AIProjectClient(
    endpoint=foundry_endpoint,
    credential=DefaultAzureCredential(),
)
# OpenAI-style client for calling the saved agent
openai_client = project_client.get_openai_client()

prompt = input("User prompt: ")
# Run the saved agent; it picks the Language tools itself
response = openai_client.responses.create(
    input=[{"role": "user", "content": prompt}],
    extra_body={"agent_reference": {"name": agent_name, "type": "agent_reference"}},
)
print(f"{agent_name}: {response.output_text}")
# Full response: lists the tools offered and the ones the agent called
print(f"\nResponse Details: {response.model_dump_json(indent=2)}")
```

- `Extract named entities from the following text: "Pierre and I went to Paris on July 14th."` returns the person, place, and date.
- Ask for entities, dates, and whether a review is positive or negative. The details show `extract_named_entities_from_text` and `detect_sentiment_from_text`.
- An empty answer with an `mcp_approval_request` in the details means step 6 was skipped.

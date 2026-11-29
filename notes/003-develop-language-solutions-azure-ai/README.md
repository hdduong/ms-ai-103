# 003 Develop natural language solutions in Azure

[develop-language-solutions-azure-ai](https://learn.microsoft.com/en-us/training/paths/develop-language-solutions-azure-ai/)

Text, speech, and translation on a Foundry resource. Each client wants a different endpoint:

| Client | Endpoint |
| --- | --- |
| Azure Language (`TextAnalyticsClient`), Voice Live agent | `https://{resource}.services.ai.azure.com` (project endpoint without `/api/projects/...`) |
| Azure Speech SDK, Azure Translator | `https://{resource}.cognitiveservices.azure.com/` |
| `AzureOpenAI` for speech models | `https://{resource}.openai.azure.com/` plus `api_version` |
| `AIProjectClient` for the MCP agents | The full project endpoint |

| Module | Title | Notes |
| --- | --- | --- |
| 001 | [Analyze text with Azure Language in Foundry Tools](https://learn.microsoft.com/en-us/training/modules/analyze-text-ai-language/) | [001-analyze-text-ai-language](001-analyze-text-ai-language/README.md) |
| 002 | [Develop a text analysis agent with the Azure Language MCP server](https://learn.microsoft.com/en-us/training/modules/develop-text-analysis-agent-language-mcp/) | [002-develop-text-analysis-agent-language-mcp](002-develop-text-analysis-agent-language-mcp/README.md) |
| 003 | [Develop a speech-capable generative AI application](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-audio-apps/) | [003-develop-generative-ai-audio-apps](003-develop-generative-ai-audio-apps/README.md) |
| 004 | [Create speech-enabled apps with Azure Speech in Microsoft Foundry Tools](https://learn.microsoft.com/en-us/training/modules/create-speech-enabled-apps/) | [004-create-speech-enabled-apps](004-create-speech-enabled-apps/README.md) |
| 005 | [Develop a speech agent with the Azure Speech MCP server](https://learn.microsoft.com/en-us/training/modules/develop-speech-agent-speech-mcp/) | [005-develop-speech-agent-speech-mcp](005-develop-speech-agent-speech-mcp/README.md) |
| 006 | [Develop an Azure Speech Voice Live Agent in Microsoft Foundry](https://learn.microsoft.com/en-us/training/modules/develop-voice-live-agent/) | [006-develop-voice-live-agent](006-develop-voice-live-agent/README.md) |
| 007 | [Translate text and speech with Microsoft Foundry Tools](https://learn.microsoft.com/en-us/training/modules/translate-text-speech/) | [007-translate-text-speech](007-translate-text-speech/README.md) |

## Labs

Each exercise is explained inside the lessons that teach its concepts. The first linked lesson has the starter, setup, and `.env`; the later ones say which function or section to fill in and what to check. There are no separate exercise pages.

| Module | Lab | In lessons |
| --- | --- | --- |
| 001 | Analyze hotel reviews | [02 Setup](001-analyze-text-ai-language/02-provision-resource.md#lab-set-up-the-hotel-review-app), [03 Language](001-analyze-text-ai-language/03-detect-language.md#lab-get-the-language-of-each-review), [04 Entities](001-analyze-text-ai-language/04-extract-entities.md#lab-get-entities-for-each-review), [05 PII](001-analyze-text-ai-language/05-extract-personal-information.md#lab-get-pii-for-each-review) |
| 002 | Text-Analysis-Agent | [03 Connect and approve](002-develop-text-analysis-agent-language-mcp/03-connect-use-language-mcp.md#lab-connect-the-tool-and-approve-it), [03 Python client](002-develop-text-analysis-agent-language-mcp/03-connect-use-language-mcp.md#lab-client-ask-text-analysis-agent) |
| 003 | Generate and transcribe speech | [02 Deploy and set up](003-develop-generative-ai-audio-apps/02-deploy-multimodal-models.md#lab-deploy-the-models-and-set-up-both-apps), [03 Transcribe](003-develop-generative-ai-audio-apps/03-transcribe-speech.md#lab-transcribe-speechwav), [04 Synthesize](003-develop-generative-ai-audio-apps/04-generate-speech.md#lab-save-the-speech-file) |
| 004 | Voice mail | [02 Setup](004-create-speech-enabled-apps/02-create-speech-resource.md#lab-set-up-the-voice-mail-app), [03 Transcribe messages](004-create-speech-enabled-apps/03-speech-to-text.md#lab-transcribe-the-messages), [04 Greeting](004-create-speech-enabled-apps/04-text-to-speech.md#lab-record-the-greeting) |
| 005 | speech-agent | [02 Storage](005-develop-speech-agent-speech-mcp/02-understand-speech-mcp.md#lab-create-the-storage-container), [03 Connect and test](005-develop-speech-agent-speech-mcp/03-connect-use-speech-mcp.md#lab-connect-the-tool-and-test-it), [03 Python client](005-develop-speech-agent-speech-mcp/03-connect-use-speech-mcp.md#lab-client-ask-the-speech-agent) |
| 006 | Voice Live agent | [04 Connect the session](006-develop-voice-live-agent/04-voice-live-agent.md#lab-connect-the-session-to-the-agent) |
| 007 | Translate text and speech | [02 Setup](007-translate-text-speech/02-translation-in-foundry.md#lab-set-up-both-translators), [03 Text](007-translate-text-speech/03-azure-translator.md#lab-pick-a-target-then-translate), [04 Speech](007-translate-text-speech/04-speech-translation.md#lab-translate-into-french-spanish-and-hindi) |

Lab code is adapted from [MicrosoftLearning/mslearn-ai-language](https://github.com/MicrosoftLearning/mslearn-ai-language) at `a9e1ab027afb769f67381719dc7ee8624452c4a8` (MIT). See [third-party notices](../../THIRD_PARTY_NOTICES.md).

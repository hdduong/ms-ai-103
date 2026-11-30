# 004 Extract insights from visual data on Azure

[insight-visual-data](https://learn.microsoft.com/en-us/training/paths/insight-visual-data/)

Images, video, documents, and search on Foundry. Each client wants a different endpoint:

| Client | Endpoint |
| --- | --- |
| OpenAI SDK for vision chat, image generation, and Sora | `https://{resource}.openai.azure.com/openai/v1` |
| Content Understanding | `https://{resource}.services.ai.azure.com` |
| Document Intelligence (Foundry or a dedicated resource) | `https://{resource}.cognitiveservices.azure.com/` |
| Azure AI Search | `https://{name}.search.windows.net` |

| Module | Title | Notes |
| --- | --- | --- |
| 001 | [Develop a vision-enabled generative AI application](https://learn.microsoft.com/en-us/training/modules/develop-generative-ai-vision-apps/) | [001-develop-generative-ai-vision-apps](001-develop-generative-ai-vision-apps/README.md) |
| 002 | [Generate images with AI](https://learn.microsoft.com/en-us/training/modules/generate-images-azure-openai/) | [002-generate-images-azure-openai](002-generate-images-azure-openai/README.md) |
| 003 | [Generate videos with Microsoft Foundry](https://learn.microsoft.com/en-us/training/modules/generate-video-with-foundry/) | [003-generate-video-with-foundry](003-generate-video-with-foundry/README.md) |
| 004 | [Analyze images with Content Understanding](https://learn.microsoft.com/en-us/training/modules/analyze-images-with-content-understanding/) | [004-analyze-images-with-content-understanding](004-analyze-images-with-content-understanding/README.md) |
| 005 | [Create a multimodal analysis solution with Azure Content Understanding](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/) | [005-analyze-content-ai](005-analyze-content-ai/README.md) |
| 006 | [Create an Azure Content Understanding client application](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/) | [006-analyze-content-ai-api](006-analyze-content-ai-api/README.md) |
| 007 | [Extract data with Azure Document Intelligence](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/) | [007-extract-data-with-document-intelligence](007-extract-data-with-document-intelligence/README.md) |
| 008 | [Create a knowledge mining solution with Azure AI Search](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/) | [008-ai-knowldge-mining](008-ai-knowldge-mining/README.md) |

## Labs

Each exercise is explained inside the lessons that teach its concepts. The first linked lesson has the starter, setup, and `.env`; the later ones say which function or section to fill in and what to check. There are no separate exercise pages.

| Module | Lab | In lessons |
| --- | --- | --- |
| 001 | Vision-enabled chat | [02 Deploy and set up](001-develop-generative-ai-vision-apps/02-deploy-multimodal-model.md#lab-deploy-the-model-and-set-up-the-app), [03 Image URL](001-develop-generative-ai-vision-apps/03-develop-visual-chat-app.md#lab-ask-about-a-hosted-image), [03 Local file](001-develop-generative-ai-vision-apps/03-develop-visual-chat-app.md#lab-ask-about-a-local-image) |
| 002 | Generate images | [03 Playground](002-generate-images-azure-openai/03-dall-e-in-openai-studio.md#lab-generate-an-image-in-the-playground), [04 Client](002-generate-images-azure-openai/04-dall-e-rest-api.md#lab-save-generated-images) |
| 003 | Sora video (historical; `sora-2` is retired) | [02 Deploy](003-generate-video-with-foundry/02-deploy-video-model.md#lab-deploy-sora-and-set-up-the-app), [03 Playground](003-generate-video-with-foundry/03-generate-video-from-prompt.md#lab-generate-a-clip-in-the-playground), [04 Jobs](003-generate-video-with-foundry/04-generate-video-in-python.md#lab-create-poll-remix-and-download) |
| 004 | Image analyzer | [02 Studio schema](004-analyze-images-with-content-understanding/02-what-is-content-understanding.md#lab-build-the-image-analyzer), [03 Analyze files](004-analyze-images-with-content-understanding/03-analyze-images-with-content-understanding.md#lab-describe-and-tag-the-sample-images) |
| 005 | Multimodal analyzers | [02 Prebuilt layout](005-analyze-content-ai/02-content-understanding.md#lab-try-the-layout-analyzer), [03 Custom schemas](005-analyze-content-ai/03-create-analyzer.md#lab-build-four-analyzers) |
| 006 | Business-card client | [02 Setup](006-analyze-content-ai-api/02-prepare-content-understanding.md#lab-set-up-the-business-card-client), [03 Create](006-analyze-content-ai-api/03-create-analyzer.md#lab-create-businesscardanalyzer), [04 Read](006-analyze-content-ai-api/04-analyze.md#lab-read-two-cards) |
| 007 | Invoices and forms | [04 Prebuilt invoice](007-extract-data-with-document-intelligence/04-use-prebuilt-models.md#lab-read-the-sample-invoice), [05 Custom template](007-extract-data-with-document-intelligence/05-train-custom-models.md#lab-train-a-template-and-test-it) |
| 008 | Margie's travel index | [03 Indexer](008-ai-knowldge-mining/03-index.md#lab-import-the-brochures), [04 Skills](008-ai-knowldge-mining/04-ai-skills.md#lab-choose-the-enrichments), [05 Search client](008-ai-knowldge-mining/05-search-index.md#lab-query-margies-index) |

Vision labs are adapted from [MicrosoftLearning/mslearn-ai-vision](https://github.com/MicrosoftLearning/mslearn-ai-vision) at `7a0a86d4bbef832d62267b61b08e1a58a312cc27` (MIT). Content Understanding, Document Intelligence, and search labs are adapted from [MicrosoftLearning/mslearn-ai-information-extraction](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction) at `a79b11a76caf9fa547d761e890b732a02bd53e56` (MIT). See [third-party notices](../../THIRD_PARTY_NOTICES.md).

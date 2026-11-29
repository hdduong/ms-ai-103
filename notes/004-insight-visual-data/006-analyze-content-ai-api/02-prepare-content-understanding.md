# 02 Prepare to use the AI Content Understanding API

[Prepare to use the AI Content Understanding API](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/02-prepare-content-understanding?pivots=text)

- Provision a **Foundry** resource, or a Foundry project (the project includes a resource). The client needs the resource **endpoint** and one **key**. Both are on the resource **Keys and Endpoint** blade, and on the project home page.
- A Foundry project is what the studio uses. Code can also sign in with Entra through the Foundry SDK and read the connection from the project.
- Install `azure-ai-contentunderstanding`. The SDK needs Python 3.9 or later. Any language can call the REST API instead.
- Before the first custom analyzer, map the completion and embedding names the schema requests. The pinned [`biz-card.json`](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction/blob/a79b11a76caf9fa547d761e890b732a02bd53e56/Labfiles/02-content-understanding-api/biz-card.json) sets `models.completion` to `gpt-5.2` and `models.embedding` to `text-embedding-3-large`. Deploying only GPT-4.1 does not satisfy that name. `PATCH /contentunderstanding/defaults?api-version=2025-11-01` maps each name to a deployment:

```json
{
  "modelDeployments": {
    "gpt-5.2": "your-gpt-5.2-deployment",
    "text-embedding-3-large": "your-embedding-deployment"
  }
}
```

If you will not deploy `gpt-5.2`, change `models.completion` in `biz-card.json` to a supported model you do deploy, and map that name the same way. Studio autodeploy of GPT-4.1 covers the `prebuilt-analyzer-completion` alias, not a custom schema that names `gpt-5.2`.

![Foundry resource endpoint and keys in the Azure portal.](images/azure-portal.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/02-prepare-content-understanding?pivots=text) (CC BY 4.0).

```bash
pip install azure-ai-contentunderstanding
```

## Lab: set up the business-card client

Lab: [Develop a Content Understanding client application](https://microsoftlearning.github.io/mslearn-ai-information-extraction/Instructions/Exercises/02-content-understanding-api.html). Starters: [`create-analyzer.py`](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction/blob/a79b11a76caf9fa547d761e890b732a02bd53e56/Labfiles/02-content-understanding-api/create-analyzer.py) and [`read-card.py`](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction/blob/a79b11a76caf9fa547d761e890b732a02bd53e56/Labfiles/02-content-understanding-api/read-card.py). The schema is already in `biz-card.json`. Creating the analyzer is [03](03-create-analyzer.md#lab-create-businesscardanalyzer). Reading a card is [04](04-analyze.md#lab-read-two-cards).

```bash
cd mslearn-ai-information-extraction/Labfiles/02-content-understanding-api
python -m venv labenv
labenv\Scripts\activate
# requirements.txt is python-dotenv; the SDK is installed beside it
pip install -r requirements.txt azure-ai-contentunderstanding
```

`.env`:

```dotenv
# Host from Keys and Endpoint, or from the studio code sample.
# Use https://{resource}.services.ai.azure.com when that is the sample's endpoint.
ENDPOINT=https://{resource}.cognitiveservices.azure.com/
KEY=your_key
ANALYZER_NAME=businesscardanalyzer
```

Copy `ENDPOINT` and `KEY` from **Keys and Endpoint**. The project URL and the `openai.azure.com` URL are the wrong hosts. Leave the analyzer name as `businesscardanalyzer`.

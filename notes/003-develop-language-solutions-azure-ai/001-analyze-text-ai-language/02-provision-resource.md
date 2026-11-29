# 02 Azure Language in Microsoft Foundry Tools

[Azure Language in Microsoft Foundry Tools](https://learn.microsoft.com/en-us/training/modules/analyze-text-ai-language/2-provision-resource?pivots=text)

- Azure Language in Foundry Tools reads text. This module covers three tasks: **language detection**, **named entity recognition**, and **PII extraction**.
- Sentiment, key phrases, and summarization still exist for old apps. Treat them as deprecated.
- You need a Foundry resource. Call it through REST or the Python SDK `azure-ai-textanalytics`.
- Auth is the resource **key** or **Microsoft Entra ID**. Use Entra in production.
- The portal home page shows the **project** endpoint. The Language client wants the **resource** endpoint: drop `/api/projects/<project-name>`. The keys are the same.

![Azure Language resource: language detection, named entity recognition, and PII extraction.](images/02-language-tasks.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/analyze-text-ai-language/2-provision-resource?pivots=text) (CC BY 4.0).

```text
Project:  https://{resource}.services.ai.azure.com/api/projects/<project-name>
Resource: https://{resource}.services.ai.azure.com
```

```python
from azure.identity import DefaultAzureCredential
from azure.ai.textanalytics import TextAnalyticsClient

# Entra token for the signed-in identity, so no key in code
credential = DefaultAzureCredential()
# One client covers detection, entities, and PII
client = TextAnalyticsClient(
    endpoint="https://{resource}.services.ai.azure.com",  # resource endpoint, not the project URL
    credential=credential,
)
```

A key client passes `AzureKeyCredential("<key>")` as the credential instead.

## Lab: set up the hotel-review app

Lab: [Analyze text](https://microsoftlearning.github.io/mslearn-ai-language/Instructions/Exercises/01-analyze-text.html). Starter: [`text-analysis.py`](https://github.com/MicrosoftLearning/mslearn-ai-language/blob/a9e1ab027afb769f67381719dc7ee8624452c4a8/Labfiles/01-analyze-text/Python/text-analysis/text-analysis.py) reads each file in `reviews/`. The steps continue in [03](03-detect-language.md#lab-get-the-language-of-each-review), [04](04-extract-entities.md#lab-get-entities-for-each-review), and [05](05-extract-personal-information.md#lab-get-pii-for-each-review).

```bash
# Work in the starter folder for this lab
cd mslearn-ai-language/Labfiles/01-analyze-text/Python/text-analysis
# Create and activate a virtual environment
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-identity, azure-ai-textanalytics==5.3.0
pip install -r requirements.txt
# Sign in so DefaultAzureCredential can use your account
az login
```

`.env`:

```dotenv
# Resource endpoint: the project endpoint without /api/projects/<project-name>
FOUNDRY_ENDPOINT=https://{resource}.services.ai.azure.com
```

In `text-analysis.py`, add the imports under **Import namespaces**, then this under **Create client using endpoint**:

```python
from azure.identity import DefaultAzureCredential
from azure.ai.textanalytics import TextAnalyticsClient

# Sign in with az login and connect to the Language endpoint from .env
credential = DefaultAzureCredential()
ai_client = TextAnalyticsClient(endpoint=foundry_endpoint, credential=credential)
```

Run `python text-analysis.py`. It prints each review and makes no Language call yet.

# 03 Create a Content Understanding analyzer

[Create a Content Understanding analyzer](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/03-create-analyzer?pivots=text)

- The studio is the usual way to design a schema. The API is how you create the same analyzer from a JSON definition.
- `baseAnalyzerId` selects the prebuilt analyzer the schema extends. A business card uses `prebuilt-document`.
- `method: extract` means the string is on the page and should be read. `generate` means the model infers it. `models.completion` and `models.embedding` name the deployments the analyzer calls.
- SDK: `begin_create_analyzer`, then `poller.result()`. The poller waits for you.
- REST: `PUT /contentunderstanding/analyzers/{name}?api-version=2025-11-01` with header `Ocp-Apim-Subscription-Key`. Read `Operation-Location` and `GET` it while `status` is `NotStarted` or `Running`. Continue only on `Succeeded`.

```json
{
  "description": "Simple business card",
  "baseAnalyzerId": "prebuilt-document",
  "config": {"returnDetails": true},
  "fieldSchema": {
    "fields": {
      "ContactName": {"type": "string", "method": "extract", "description": "Name on business card"},
      "EmailAddress": {"type": "string", "method": "extract", "description": "Email address on business card"}
    }
  },
  "models": {"completion": "gpt-4.1", "embedding": "text-embedding-3-large"}
}
```

```python
from azure.ai.contentunderstanding import ContentUnderstandingClient
from azure.core.credentials import AzureKeyCredential

# Key auth. resource= is required; body= is not a parameter of this SDK
client = ContentUnderstandingClient(
    endpoint=endpoint,
    credential=AzureKeyCredential(key),
)
poller = client.begin_create_analyzer(
    "business_card_analyser",
    resource=analyzer_definition,
)
result = poller.result()
print(result.analyzer_id)
```

```python
import json
import time
import requests

headers = {
    "Ocp-Apim-Subscription-Key": key,
    "Content-Type": "application/json",
}
url = f"{endpoint}/contentunderstanding/analyzers/{analyzer_name}?api-version=2025-11-01"
response = requests.put(url, headers=headers, data=json.dumps(schema_json))
response.raise_for_status()
# Operation-Location is the URL to poll
callback_url = response.headers["Operation-Location"]
while True:
    result_response = requests.get(callback_url, headers=headers)
    result_response.raise_for_status()
    body = result_response.json()
    status = body.get("status")
    if status == "Succeeded":
        break
    if status == "Failed":
        raise RuntimeError(body.get("error") or body)
    # NotStarted is still in progress. Anything else is unexpected.
    if status not in ("NotStarted", "Running"):
        raise RuntimeError(body)
    time.sleep(2)
```

## Lab: create businesscardanalyzer

`biz-card.json` extends `prebuilt-document` and extracts `Company`, `Name`, `Title`, `Email`, and `Phone`. Its completion model is `gpt-5.2`. In `create_analyzer`:

```python
client = ContentUnderstandingClient(
    endpoint=endpoint,
    credential=AzureKeyCredential(key),
)
# The file is a JSON string; the client wants the object
analyzer_definition = json.loads(schema)
# allow_replace updates the analyzer if this name already exists
poller = client.begin_create_analyzer(
    analyzer_id=analyzer,
    resource=analyzer_definition,
    allow_replace=True,
)
result = poller.result()
print(f"Status: {result['status'] if isinstance(result, dict) else 'Succeeded'}")
```

Run `python create-analyzer.py`. It should report that `businesscardanalyzer` was created. [04](04-analyze.md#lab-read-two-cards) calls it.

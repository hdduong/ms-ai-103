# 03 Analyze images with Content Understanding

[Analyze images with Content Understanding](https://learn.microsoft.com/en-us/training/modules/analyze-images-with-content-understanding/3-analyze-images-with-content-understanding?pivots=text)

- Image inputs: JPEG, PNG, BMP, TIFF, HEIF, and PDF (including multi-page).
- Prebuilt image analyzers: **prebuilt-image** (general description), **prebuilt-receipt**, **prebuilt-invoice**, **prebuilt-idDocument**.
- Call `begin_analyze` with the analyzer id and an `AnalysisInput`. `poller.result()` waits. API version in this module: `2025-11-01`.
- Each content item has `markdown` (for search and RAG), `fields` (with confidence), and `source` grounding such as `D(1,100,50,300,50,300,80,100,80)`.
- Confidence: **0.9+** can be automated, **0.7–0.9** needs review for critical fields, **below 0.7** should be checked by a person.
- Clear, upright, single-subject images extract more reliably than cluttered or rotated ones.

A product-image result looks like this:

```json
{
  "contents": [
    {
      "markdown": "Product label showing 'Contoso Widget Pro'...",
      "fields": {
        "ProductName": {"type": "string", "valueString": "Contoso Widget Pro", "confidence": 0.95, "source": "D(1,100,50,300,50,300,80,100,80)"},
        "Condition": {"type": "string", "valueString": "new", "confidence": 0.89},
        "Description": {"type": "string", "valueString": "A silver electronic device in retail packaging"}
      }
    }
  ]
}
```

```python
from azure.ai.contentunderstanding import ContentUnderstandingClient
from azure.ai.contentunderstanding.models import AnalysisInput, AnalysisResult
from azure.identity import DefaultAzureCredential

# Entra credential; a key client uses AzureKeyCredential instead
credential = DefaultAzureCredential()
client = ContentUnderstandingClient(
    endpoint="https://{resource}.services.ai.azure.com",
    credential=credential,
    api_version="2025-11-01",
)
# Send the file bytes and wait for the analyzer
with open("my_image.png", "rb") as image_file:
    file_bytes = image_file.read()
poller = client.begin_analyze(
    analyzer_id="product-image",
    inputs=[AnalysisInput(data=file_bytes)],
)
result: AnalysisResult = poller.result()
```

## Lab: describe and tag the sample images

Starter: [`analyze-image.py`](https://github.com/MicrosoftLearning/mslearn-ai-vision/blob/7a0a86d4bbef832d62267b61b08e1a58a312cc27/Labfiles/content-understanding/python/analyze-image.py). The loop that reads `images/image1.jpg`, `image2.jpg`, and `image3.jpg` is already there.

```bash
cd mslearn-ai-vision/Labfiles/content-understanding/python
python -m venv labenv
labenv\Scripts\activate
# dotenv, azure-identity, azure-ai-contentunderstanding
pip install -r requirements.txt
az login
```

`.env`:

```dotenv
ENDPOINT=https://{resource}.services.ai.azure.com
ANALYZER=your_analyzer_id
```

Under **Add references** and **Set up Content Understanding client**:

```python
from azure.ai.contentunderstanding import ContentUnderstandingClient
from azure.ai.contentunderstanding.models import AnalysisInput, AnalysisResult
from azure.core.exceptions import AzureError
from azure.identity import DefaultAzureCredential

credential = DefaultAzureCredential()
client = ContentUnderstandingClient(
    endpoint=endpoint,
    credential=credential,
    api_version=api_version,
)
```

Under **Analyze the file** (`file_bytes` is already loaded):

```python
# Submit this image to the analyzer built in the studio
poller = client.begin_analyze(
    analyzer_id=analyzer_id,
    inputs=[AnalysisInput(data=file_bytes)],
)
result: AnalysisResult = poller.result()
# Description is a string; Tags is a list of strings
for field in result.contents[0].fields:
    if field == "Description":
        print(result.contents[0].fields[field].value_string)
    elif field == "Tags":
        for tag in result.contents[0].fields[field].value_array:
            print(tag.value_string)
```

Run `python analyze-image.py` and enter `1`, `2`, or `3` (giraffe, elephant, lion). Each run prints a description and a tag list. Any other input exits.

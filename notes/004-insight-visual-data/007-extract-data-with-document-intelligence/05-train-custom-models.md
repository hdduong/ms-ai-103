# 05 Train and use custom models

[Train and use custom models](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/5-train-custom-models?pivots=text)

- Custom extraction is supervised: you label the fields, then the service finds them on new documents.
- **Template** models need a stable layout (forms, applications). They extract key-value pairs, selection marks, tables, regions, and signatures, train in minutes, and cover 100+ languages. Start here when every form looks the same.
- **Neural** models are better when the layout changes. They allow overlapping fields, signature detection, and confidence at table, row, and cell level. They take longer, cost more, and support fewer languages.
- A **classifier** picks the document type so you can route it to the right extraction model.
- A **composed** model in the v4 API this lab uses needs that classifier up front. Train the classifier, then map each of its document types to a component model id when you build the composed model. One analyze call on the composed model id runs the classifier and returns fields from the mapped model. Older APIs picked the component model without a separate classifier.

| | Template | Neural |
| --- | --- | --- |
| Layout | Fixed | Varies |
| Train | Minutes, cheaper | Longer, costs more |
| Accuracy | Drops when the layout shifts | Higher on semi-structured documents |

Training files in the container: an `ocr.json` and a `labels.json` per sample, plus one `fields.json` for the field list. Generate a SAS URL and call **Build model**, then **Get model** for the model id. Studio does the same labeling visually. Use at least five or six samples.

Calling a custom model is the same analyze call as a prebuilt model. The first argument is your model id.

```python
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeDocumentRequest

document_intelligence_client = DocumentIntelligenceClient(
    endpoint=endpoint,
    credential=AzureKeyCredential(key),
)
task = document_intelligence_client.begin_analyze_document(
    model_id,
    AnalyzeDocumentRequest(url_source=form_url),
)
result = task.result()
```

## Lab: train a template and test it

The prebuilt client from [04](04-use-prebuilt-models.md#lab-read-the-sample-invoice) stays as it is. This lab uses `Labfiles/03-document-intelligence/custom`.

1. In `setup.sh`, set `subscription_id`, `resource_group`, and `location` (`eastus`, not `East US`). Move `expiry_date` into the future if it has passed.
2. Run `bash setup.sh` (Git Bash, WSL, or Cloud Shell) while signed in. It creates a storage account and uploads `sample-forms` to the `sampleforms` container. Copy the SAS URI it prints.
3. In Document Intelligence Studio, open **Custom extraction model**. Create a project pointed at that container.
4. Train with build mode **Template**. Note the model id. Wait until status is **succeeded**.

`test-model.py` is already complete. `.env`:

```dotenv
DOC_INTELLIGENCE_ENDPOINT=https://{resource}.cognitiveservices.azure.com/
DOC_INTELLIGENCE_KEY=your_key
MODEL_ID=your_model_id
```

```bash
cd mslearn-ai-information-extraction/Labfiles/03-document-intelligence/custom/Python
python -m venv labenv
labenv\Scripts\activate
pip install -r requirements.txt
python test-model.py
```

The script analyzes `test1.jpg` from the lab repo (a file that was not used as a labeled training sample). For each document it prints `doc_type`, document confidence, `model_id`, and every field with `valueString` or `content` plus that field's confidence.

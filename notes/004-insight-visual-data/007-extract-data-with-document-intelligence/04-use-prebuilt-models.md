# 04 Use prebuilt models

[Use prebuilt models](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/4-use-prebuilt-models?pivots=text)

- Prebuilt models are already trained. Use one before you spend time on a custom model.
- **Read** extracts printed and handwritten text, detects the language of each line, and marks handwriting. Use `pages` to limit a multi-page PDF or TIFF. Choose read when the document has no fixed layout.
- **Layout** adds selection marks (selected or not, plus confidence), tables (cell content, bounding box, row and column indexes, merged cells), and structure. Optional feature: `keyValuePairs`.
- The old **general document** model was removed in the `2023-10-31-preview` API. Key-value pairs and entities from that model now live on layout and the other prebuilt models.

![Read model: lines of text on a sample document.](images/read-prebuilt-sample.png)

![Layout model: tables and structure on a sample document.](images/layout-prebuilt-sample.png)

Screenshots from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/4-use-prebuilt-models?pivots=text) (CC BY 4.0).

| Group | Model ids to remember |
| --- | --- |
| Analysis | `prebuilt-read`, `prebuilt-layout` |
| Financial | invoice, receipt (including a single-page hotel receipt), bank statement, check, pay stub, credit card, contract |
| US tax | unified tax, W-2, 1098, 1099, 1040 |
| US mortgage | 1003 (URLA), 1004 (URAR), 1005, 1008, closing disclosure |
| Identity | ID document (US driver license, EU ID and license, passport), health insurance card, marriage certificate |

The ID document model returns names, dates of birth, document numbers, and endorsements. Storing that data needs the person's permission.

Every prebuilt model returns lines and words. Depending on the model you also get key-value pairs, selection marks, tables, and a fixed field set. The invoice model includes `CustomerName` and `InvoiceTotal`. A form with no prebuilt model is a custom-model problem ([05](05-train-custom-models.md)).

## Lab: read the sample invoice

Lab: [Analyze documents with Document Intelligence](https://microsoftlearning.github.io/mslearn-ai-information-extraction/Instructions/Exercises/03-document-intelligence.html). Starter: [`document-analysis.py`](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction/blob/a79b11a76caf9fa547d761e890b732a02bd53e56/Labfiles/03-document-intelligence/prebuilt/Python/document-analysis.py). The file URL, locale `en-US`, and model id `prebuilt-invoice` are already set. The custom model continues in [05](05-train-custom-models.md#lab-train-a-template-and-test-it).

```bash
cd mslearn-ai-information-extraction/Labfiles/03-document-intelligence/prebuilt/Python
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-ai-documentintelligence==1.0.2
pip install -r requirements.txt
```

`.env`:

```dotenv
ENDPOINT=https://{resource}.cognitiveservices.azure.com/
KEY=your_key
```

```python
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient
from azure.ai.documentintelligence.models import AnalyzeDocumentRequest

document_analysis_client = DocumentIntelligenceClient(
    endpoint=endpoint,
    credential=AzureKeyCredential(key),
)
# url_source points at the sample invoice PDF in the lab repo
poller = document_analysis_client.begin_analyze_document(
    fileModelId,
    AnalyzeDocumentRequest(url_source=fileUri),
    locale=fileLocale,
)
result = poller.result()
for document in result.documents:
    # Name fields are valueString. InvoiceTotal is valueCurrency.
    vendor_name = document.fields.get("VendorName")
    if vendor_name:
        print(vendor_name.get("valueString"), vendor_name.get("confidence"))
    customer_name = document.fields.get("CustomerName")
    if customer_name:
        print(customer_name.get("valueString"), customer_name.get("confidence"))
    invoice_total = document.fields.get("InvoiceTotal")
    if invoice_total:
        amount = invoice_total.get("valueCurrency", {})
        print(amount.get("currencySymbol", "$"), amount.get("amount"), invoice_total.get("confidence"))
```

Run `python document-analysis.py`. Compare the vendor, customer, and total with the sample invoice. Each line includes a confidence score.

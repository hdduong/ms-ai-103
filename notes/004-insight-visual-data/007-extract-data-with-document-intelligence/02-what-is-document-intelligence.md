# 02 What is Azure Document Intelligence?

[What is Azure Document Intelligence?](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/2-what-is-document-intelligence?pivots=text)

- Document Intelligence uses OCR and deep learning to return text, key-value pairs, selection marks, and tables. Bounding boxes are page coordinates. The response is JSON that keeps the document structure.
- Three model groups: **document analysis** (read and layout), **prebuilt** (invoices, receipts, IDs, tax forms), and **custom** (your labeled forms).
- Call it with the REST API, the Python, C#, Java, or JavaScript SDK, [Document Intelligence Studio](https://documentintelligence.ai.azure.com), or the Foundry portal.
- A **Foundry** resource is the right choice when several Foundry tools share one endpoint and key. A **Document Intelligence** resource is the right choice when this is the only service.

![Document Intelligence drawing fields and bounding boxes on a form.](images/document-intelligence-example.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/2-what-is-document-intelligence?pivots=text) (CC BY 4.0).

Input limits:

| Rule | Limit |
| --- | --- |
| Formats | JPEG, PNG, BMP, PDF, TIFF. In v4, **read** and **layout** both also accept Microsoft Office files. |
| Size | Under 500 MB (standard) or 4 MB (free) |
| Image | 50×50 to 10,000×10,000 pixels |
| PDF | Under 17×17 inches, and not password-protected |

```python
from azure.core.credentials import AzureKeyCredential
from azure.ai.documentintelligence import DocumentIntelligenceClient

# Same client for prebuilt-invoice and for a custom model id
client = DocumentIntelligenceClient(
    endpoint="https://{resource}.cognitiveservices.azure.com/",
    credential=AzureKeyCredential(key),
)
```

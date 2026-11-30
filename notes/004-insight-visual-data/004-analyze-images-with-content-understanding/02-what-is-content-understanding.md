# 02 What is Content Understanding?

[What is Content Understanding?](https://learn.microsoft.com/en-us/training/modules/analyze-images-with-content-understanding/2-what-is-content-understanding?pivots=text)

- Content Understanding turns documents, images, video, and audio into structured fields. You define a schema instead of writing a prompt for each file.
- An **analyzer** is the unit you call. It picks the base type (document, image, audio, or video), the models, and the field schema.
- **Prebuilt** analyzers cover invoices, receipts, and call-center audio. **Custom** analyzers use your schema.
- Pipeline: content extraction (OCR, transcription, layout) → field extraction → confidence (0 to 1) and **grounding** (where in the file the value came from) → Markdown for search, or JSON for automation.
- Content Safety filters violence, hate, and exploitation. Describing faces in video or images is a biometric use and needs notice and consent.

Field methods:

| Method | What it does |
| --- | --- |
| `extract` | Read a value that is printed on a **document**. Image analyzers reject this method. |
| `classify` | Pick one value from an `enum` |
| `generate` | Write a value the model infers, such as a name or a description |

```json
{
  "description": "Product image analyzer",
  "baseAnalyzerId": "prebuilt-image",
  "fieldSchema": {
    "fields": {
      "ProductName": {"type": "string", "method": "generate", "description": "Name of the product visible in the image"},
      "Condition": {"type": "string", "method": "classify", "enum": ["new", "used", "damaged"], "description": "Condition of the product"},
      "Description": {"type": "string", "method": "generate", "description": "Brief description of what the image shows"}
    }
  }
}
```

## Lab: build the image analyzer

Lab: [Analyze images with Azure Content Understanding](https://microsoftlearning.github.io/mslearn-ai-vision/Instructions/Exercises/04-content-understanding.html). The Python client is in [03](03-analyze-images-with-content-understanding.md#lab-describe-and-tag-the-sample-images).

1. Create a Foundry project in a [Content Understanding region](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/language-region-support), such as **East US 2**.
2. Create a storage account in the same region and resource group (Standard, LRS).
3. In [Content Understanding Studio](https://contentunderstanding.ai.azure.com/home), add the Foundry resource and enable **auto-deployment** of the required models.
4. Create a project of type **Extract content and field with custom schema**. Connect the Foundry resource, the storage account, and a chat model such as gpt-5.2.
5. Upload `lion.jpg`. Template: **Image Analysis**, schema **Start from Scratch**.
6. Add two fields, both method **Generate**:

| Field | Type | Description |
| --- | --- | --- |
| `Description` | String | Image description |
| `Tags` | List of strings | Image tags |

7. Run analysis, then **Build analyzer** and note the analyzer name.

The code example in the studio shows the resource endpoint. Use that host, not the project URL and not the OpenAI URL:

```text
https://{foundry-resource}.services.ai.azure.com/
```

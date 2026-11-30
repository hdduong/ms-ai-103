# 04 Analyze content

[Analyze content](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/04-analyze?pivots=text)

- Same async shape as create: start the operation, then wait. A file URL uses `analyze`. Local bytes use `analyzeBinary`.
- SDK: `begin_analyze_binary` (or `begin_analyze` with an `AnalysisInput`). `poller.result()` is the `AnalysisResult`.
- REST: `POST .../analyzers/{name}:analyze?api-version=2025-11-01`, then poll `Operation-Location` until `status` is `Succeeded`.
- A document result has `contents[]`. Each item has `markdown`, `fields`, and OCR `pages` (words, lines, paragraphs) when `returnDetails` is true.
- SDK string fields: `field_data.type == "string"` and `field_data.value`. REST string fields: `field_data["valueString"]`.
- Confidence and `source` grounding are a **document** option (`estimateFieldSourceAndConfidence` on the analyzer, or `estimateSourceAndConfidence` on a field). They apply to document `extract`, `classify`, and `generate` fields. Image analyzers do not return them. On a document, **0.9+** can be automated, **0.7–0.9** needs review for a critical field, and **below 0.7** should be checked by a person.

![Sample business card for John Smith, john@contoso.com.](images/business-card.png)

Image from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai-api/04-analyze?pivots=text) (CC BY 4.0).

The John Smith card comes back as `ContactName: John Smith` (confidence about 0.994) and `EmailAddress: john@contoso.com` (about 0.998).

```python
# Local file. A URL client calls begin_analyze with an input url instead
with open(image_file, "rb") as file:
    image_data = file.read()
poller = client.begin_analyze_binary(
    analyzer_id=analyzer,
    binary_input=image_data,
)
result = poller.result()
content = result.contents[0]
for field_name, field_data in content.fields.items():
    if field_data.type == "string":
        print(f"{field_name}: {field_data.value}")
```

```python
# REST body is under result.contents; string values are valueString
contents = result_json["result"]["contents"]
for content in contents:
    for field_name, field_data in content["fields"].items():
        if field_data["type"] == "string":
            print(f"{field_name}: {field_data['valueString']}")
```

## Lab: read two cards

In `read-card.py`, inside `analyze_card`:

```python
client = ContentUnderstandingClient(
    endpoint=endpoint,
    credential=AzureKeyCredential(key),
)
with open(image_file, "rb") as file:
    image_data = file.read()
poller = client.begin_analyze_binary(
    analyzer_id=analyzer,
    binary_input=image_data,
)
result = poller.result()
# as_dict walks nested models. dict(result) leaves them as objects, and default=str then writes those objects as strings.
with open("results.json", "w") as json_file:
    json.dump(result.as_dict(), json_file, indent=4)
for content in result.contents:
    if content.fields:
        for field_name, field_data in content.fields.items():
            value = field_data.value if hasattr(field_data, "value") else None
            print(f"{field_name}: {value}")
```

Run `python read-card.py biz-card-1.png`. Fields match Roberto Tamburello at Adventure Works Cycles (`Company`, `Name`, `Title`, `Email`, `Phone`). Run it again with `biz-card-2.png` for Mary Duartes at Contoso. The full JSON, including OCR pages, is in `results.json`.

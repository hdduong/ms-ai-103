# 03 Use the Document Intelligence Studio

[Use the Document Intelligence Studio](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/3-use-document-intelligence-studio?pivots=text)

- Studio is at `https://documentintelligence.ai.azure.com`. It runs document analysis, prebuilt models, and custom projects against your resource endpoint and key.
- Custom projects: upload at least **5 or 6** forms to a blob container, set **CORS** so Studio can read the container, label fields in the browser, train, then test a file that was not in the training set.
- Studio writes `ocr.json`, `labels.json`, and `fields.json` for you. You do not hand-author those files when you label in the browser.

![Document Intelligence Studio home page: document analysis, prebuilt models, and custom models.](images/document-intelligence-homepage.png)

Screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/extract-data-with-document-intelligence/3-use-document-intelligence-studio?pivots=text) (CC BY 4.0).

Add-on features, some of them billed separately: high-resolution extraction, formulas, font properties, barcodes, searchable PDF, query fields (natural-language field questions), and key-value pairs on the layout model.

The custom-model lab in [05](05-train-custom-models.md#lab-train-a-template-and-test-it) uses this studio with build mode **Template**.

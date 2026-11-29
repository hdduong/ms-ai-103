# 02 What is Azure Content Understanding?

[What is Azure Content Understanding?](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/02-content-understanding?pivots=text)

- One Foundry service covers documents, images, audio, and video. You build it in the Foundry portal, in Content Understanding Studio, or with the API.
- **Bring your own model**: a custom analyzer can use a chat or embedding deployment you already created in Foundry.
- Custom analyzers need default deployments of **GPT-4.1**, **GPT-4.1-mini**, and **text-embedding-3-large**. The studio checkbox **Enable autodeployment for required models** creates them.
- Prebuilt **OCR/Read** and **Layout** do **not** need a generative model. Read returns words, paragraphs, formulas, and barcodes. Layout also returns tables, figures, structure, hyperlinks, and annotations. Neither returns custom fields such as an invoice total.

![Content Understanding extracting fields from an invoice.](images/document-analysis.png)

![Content Understanding reading a chart in an image.](images/image-analysis.png)

![Content Understanding summarizing an audio recording.](images/audio-analysis.png)

![Content Understanding extracting segments from a video.](images/video-analysis.png)

Screenshots from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/02-content-understanding?pivots=text) (CC BY 4.0).

## Lab: try the Layout analyzer

Lab: [Extract information from multimodal content](https://microsoftlearning.github.io/mslearn-ai-information-extraction/Instructions/Exercises/01-content-understanding.html). Download `content.zip` from the lab files and extract it. The custom analyzers are in [03](03-create-analyzer.md#lab-build-four-analyzers).

In the Foundry portal, open the **Layout** analyzer playground and run it on a sample or on one of the extracted files. The result is text, tables, and structure, as formatted output or raw JSON. It will not fill `VendorName` or `Total`.

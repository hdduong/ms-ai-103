# 03 Create a Content Understanding analyzer

[Create a Content Understanding analyzer](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/03-create-analyzer?pivots=text)

1. Create a Foundry resource in a [supported region](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/language-region-support).
2. Define a schema from a sample file and a template. You can label fields yourself. Generative AI often maps sample values without a large training set.
3. Test on the sample or on another upload. The test shows field values and the JSON a client would receive.
4. **Build** the analyzer. Clients then call the Foundry resource endpoint. You can build a new named version after you change the schema.

Only some prebuilt models appear in the Foundry portal. Custom schemas are built in [Content Understanding Studio](https://ai.azure.com/contentunderstanding). A studio project also provisions storage and a key vault.

![Sample content becomes a schema, the schema becomes an analyzer, and a client calls that analyzer.](images/analyzer.png)

![New Content Understanding project, tied to a Foundry resource.](images/new-project.png)

Diagram and screenshot from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/03-create-analyzer?pivots=text) (CC BY 4.0).

Field types and templates depend on the file you uploaded. Documents can add barcode and formula extraction. See the product pages for [documents](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/document/overview), [images](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/image/overview), [audio](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/audio/overview), and [video](https://learn.microsoft.com/en-us/azure/ai-services/content-understanding/video/overview).

## Lab: build four analyzers

Create a storage account in the same resource group and region, then connect it in the studio with autodeploy enabled. Each project type is **Extract content and fields with a custom schema**. Build these analyzers and test the second file of each pair.

| Analyzer | Template | Sample, then test file | Fields to know |
| --- | --- | --- | --- |
| `invoiceanalyzer` | Invoice | `invoice-1234.pdf`, then `invoice-1235.pdf` | Delete `BillingAddress`. **Suggest** fills the rest, including `Items`. Add `TotalQuantity` (string, method Auto). |
| `slideanalyzer` | Image analysis | `slide-1.jpg`, then `slide-2.jpg` | `Title`, `Summary` (string, Generate), `Charts` (integer, Generate). `QuarterlyRevenue` and `ProductCategories` are lists of objects. Slide 2 has no product-category split, so that list stays empty. |
| `voicemailanalyzer` | Audio analysis | `call-1.mp3`, then `call-2.mp3` | `Caller`, `Summary`, `Actions`, `CallbackNumber` (strings), `AlternativeContacts` (list of strings). All Generate. Use **Get transcription preview** first. |
| `meetinganalyzer` | Video analysis | `meeting-1.mp4`, then `meeting-2.mp4` | Fields are per segment: `Summary`, `Participants` (integer), `ParticipantNames`, `SharedSlides` (lists of strings), `AssignedActions` (list of objects with `Task` and `AssignedTo`). |

**Suggest** on the invoice replaces the current schema. Save only when you mean to replace it. Audio and video analysis take longer than a document. The **Results** pane is the JSON from [04](04-use-api.md).

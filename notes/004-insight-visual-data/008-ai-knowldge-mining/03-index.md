# 03 Extract data with an indexer

[Extract data with an indexer](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/3-index?pivots=text)

- An **index** is the searchable JSON. An **indexer** fills it from a data source (blob container, database, or another store).
- **Document cracking** opens each source file. The enrichment pipeline then adds fields. One indexed item is one JSON document.
- Images in a file can be pulled into `normalized_images` (`image0`, `image1`, …). Skills run at a **context** in that tree, so an OCR skill can run once per image.
- A later skill can read an earlier skill's output. A merge skill combines `content` with each image's `Text` into `merged_content`.
- Source fields map to the index **implicitly** (same name) or **explicitly** (rename, or run a function). Skill outputs are always mapped explicitly, from their path in the tree to an index field.

![An indexer reads a data source and writes an index.](images/indexer.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/3-index?pivots=text) (CC BY 4.0).

```text
document
  metadata_storage_name
  metadata_author
  content
  normalized_images
    image0
      Text
  language
  merged_content
```

## Lab: import the brochures

Lab: [Create a knowledge mining solution](https://microsoftlearning.github.io/mslearn-ai-information-extraction/Instructions/Exercises/04-knowledge-mining.html). Create an Azure AI Search resource and a storage account in the **same region**. Upload the PDFs from `documents.zip` to a private blob container named `documents`.

On the search resource, **Import data** → Azure Blob Storage → **keyword search** → the `documents` container. Enrichments are in [04](04-ai-skills.md#lab-choose-the-enrichments). The wizard's object prefix is `margies-index`, so the indexer is named `margies-index-indexer`. Refresh until its status is **Success**. Schedule: **Once**.

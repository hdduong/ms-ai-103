# 02 What is Azure AI Search?

[What is Azure AI Search?](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/2-azure-ai-search?pivots=text)

- Azure AI Search indexes structured, semi-structured, and unstructured data, then answers queries against that index.
- Three exam scenarios: **enterprise search**, **RAG** (vector indexes used as grounding data), and **knowledge mining** (the indexer pulls entities, key phrases, and OCR text out of documents).
- This module is the knowledge-mining path: AI skills run during indexing, and the enriched fields can also be written to a knowledge store.

![One Azure AI Search index serving several applications.](images/ai-search.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/2-azure-ai-search?pivots=text) (CC BY 4.0).

```text
https://{name}.search.windows.net
```

A query uses the **query key**. Creating an index, indexer, or skillset uses an **admin key**.

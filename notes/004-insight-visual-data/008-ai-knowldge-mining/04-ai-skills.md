# 04 Enrich extracted data with AI skills

[Enrich extracted data with AI skills](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/4-ai-skills?pivots=text)

- A **skillset** is the ordered list of skills the indexer runs. Each skill adds fields to the document the next skill can read.
- Built-in skills call Foundry Tools: language detection, entities (people, locations), key phrases, translation, PII extraction or redaction, OCR, and image captions and tags.
- The free enrichment that ships with Azure AI Search indexes **20 documents or fewer**. A production indexer attaches your own Foundry resource, in the **same region** as the search service.
- A **custom skill** is your code, often an Azure Function. A typical wrapper sends a document to a Document Intelligence model and writes the returned fields back into the pipeline.

![An indexer passing documents through a skillset before they reach the index.](images/skillset.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/4-ai-skills?pivots=text) (CC BY 4.0).

## Lab: choose the enrichments

On **Apply AI enrichments** in the import wizard from [03](03-index.md#lab-import-the-brochures):

- **Extract phrases** → index field `keyPhrases`
- **Extract entities**, and keep only **Persons** and **Locations** → `persons` and `locations`
- **Extract text from images**, with **Generate tags** and **Categorize content**
- Leave the free Foundry Tools resource selected

On **Preview mappings**, set the field flags like this and leave the other fields at their defaults:

| Field | Retrievable | Filterable | Sortable | Facetable | Searchable |
| --- | --- | --- | --- | --- | --- |
| `metadata_storage_size` | yes | yes | yes | | |
| `metadata_storage_last_modified` | yes | yes | yes | | |
| `title` | yes | yes | yes | | yes |
| `locations` | yes | yes | | | yes |
| `persons` | yes | yes | | | yes |
| `keyPhrases` | yes | yes | | | yes |

Enable the semantic ranker on the advanced page. The search client in [05](05-search-index.md#lab-query-margies-index) reads `title`, `locations`, `persons`, and `keyPhrases`, and sorts by `title`.

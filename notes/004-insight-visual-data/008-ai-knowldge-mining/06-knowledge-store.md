# 06 Persist extracted information in a knowledge store

[Persist extracted information in a knowledge store](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/6-knowledge-store?pivots=text)

- The index is for queries. A **knowledge store** keeps the same enriched data for other workloads.
- You define the store on the **skillset**. When the indexer runs, it writes **projections**:
  - JSON objects, for a downstream ETL process
  - tables, for reporting
  - image files, for the pictures the pipeline extracted
- Projections are a second output of the same run that updates the index. They are not a separate crawl.

![The indexer writes projections into a knowledge store beside the search index.](images/knowledge-store.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/6-knowledge-store?pivots=text) (CC BY 4.0).

The brochure lab's **Import data** keyword-search wizard does not create a knowledge store. `margies-index` still has the enriched fields from [04](04-ai-skills.md#lab-choose-the-enrichments); they are only in the index, not in blob projections.

```text
skillset
  knowledgeStore
    projections
      tables    -> rows for reporting
      objects   -> one JSON file per enriched document
      files     -> images extracted during indexing
```

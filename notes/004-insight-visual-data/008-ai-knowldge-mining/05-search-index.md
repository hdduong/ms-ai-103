# 05 Search an index

[Search an index](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/5-search-index?pivots=text)

- The index is a set of JSON documents. Each field has attributes:

| Attribute | Role |
| --- | --- |
| `key` | Unique id for the document |
| `searchable` | Included in full-text search |
| `filterable` | Usable in a filter |
| `sortable` | Usable in `orderby` |
| `facetable` | Returns the distinct values for a facet list |
| `retrievable` | Returned in results. On by default until you remove it. |

- Full-text search uses Lucene. **Simple** is the default and matches the user's terms. **Full** adds regular expressions and the richer syntax. A field restriction is never part of `search`. Both parsers take it as a separate OData `filter`.
- `searchMode=any` (default) matches any term. `searchMode=all` requires every term. `comfortable hotel` with `any` hits either word; with `all` it hits only documents that contain both.
- Query stages: parse (term, phrase in quotes, prefix such as `air*`), lexical analysis (lowercase, drop stop words, stem), retrieve, then score. A service created after July 15, 2020 scores with **BM25**. BM25 is a TF/IDF-style ranker: a rare term, and a term that repeats in the document, scores higher. Older services still default to classic similarity.
- OData `$filter` is **case-sensitive**. `author eq 'Reviewer'` does not match `reviewer`.
- Default sort is the relevance score. `$orderby=last_modified desc` overrides it. The field must be sortable.

![A client querying an Azure AI Search index.](images/search-index.png)

Diagram from [Microsoft Learn](https://learn.microsoft.com/en-us/training/modules/ai-knowldge-mining/5-search-index?pivots=text) (CC BY 4.0).

`author='Reviewer'` inside `search` is more search text. It does not compare the `author` field. Put the predicate in `filter` for either query type:

```text
search=London
$filter=author eq 'Reviewer'
queryType=Simple
```

```text
search=London
$filter=author eq 'Reviewer'
queryType=Full
```

Facets: ask for the distinct values, then filter on the one the user picks.

```text
search=*
facet=author
```

```text
search=*
$filter=author eq 'selected-facet-value-here'
```

```python
from azure.core.credentials import AzureKeyCredential
from azure.search.documents import SearchClient

# Query key, not the admin key
search_client = SearchClient(endpoint, index_name, AzureKeyCredential(query_key))
found = search_client.search(
    search_text="New York",
    select=["title", "keyPhrases"],
    include_total_count=True,
)
print(found.get_count())
```

## Lab: query margies-index

In Search explorer, `*` returns every document (`count: true` adds `@odata.count`). Then narrow the payload:

```json
{"search": "*", "count": true, "select": "title,locations"}
```

```json
{"search": "New York", "count": true, "select": "title,keyPhrases"}
```

```json
{"search": "New York", "count": true, "select": "title,keyPhrases", "filter": "metadata_storage_size lt 380000"}
```

`title` is the file name. `locations` and `keyPhrases` came from the skills in [04](04-ai-skills.md#lab-choose-the-enrichments). The last query keeps only brochures smaller than 380,000 bytes.

Starter: [`search-app.py`](https://github.com/MicrosoftLearning/mslearn-ai-information-extraction/blob/a79b11a76caf9fa547d761e890b732a02bd53e56/Labfiles/04-knowledge-mining/search-app.py). The search loop is already written. It needs **Python 3.12 or later**: `print(f"...{document["title"]}")` reuses double quotes inside the f-string. On 3.11, change that field read to `document['title']` before the file will parse.

```bash
cd mslearn-ai-information-extraction/Labfiles/04-knowledge-mining
python -m venv labenv
labenv\Scripts\activate
# python-dotenv, azure-search-documents==11.6.0
pip install -r requirements.txt
```

`.env` (the query key may have a blank name on the Keys blade; that is the default query key):

```dotenv
SEARCH_ENDPOINT=https://{name}.search.windows.net
QUERY_KEY=your_query_key
INDEX_NAME=margies-index
```

```python
search_client = SearchClient(search_endpoint, index, AzureKeyCredential(query_key))
found_documents = search_client.search(
    search_text=query_text,
    select=["title", "locations", "persons", "keyPhrases"],
    order_by=["title"],
    include_total_count=True,
)
```

Run `python search-app.py`. Try `London`, then `flights`. Results list the file name, locations, people, and key phrases, sorted by title. `quit` exits.

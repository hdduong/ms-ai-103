# 04 Extract entities

[Extract entities](https://learn.microsoft.com/en-us/training/modules/analyze-text-ai-language/6-extract-entities?pivots=text)

- Named entity recognition finds mentions and labels them.
- Categories to remember: **Person**, **PersonType**, **Location**, **DateTime**, **Organization**, **Address**, **Email**, **URL**. The [category list](https://learn.microsoft.com/azure/ai-services/language-service/named-entity-recognition/concepts/named-entity-categories) is longer.
- Entity and PII calls assume English unless you pass `language`. The client's default language is `en`.

```python
documents = [
    "Microsoft was founded on April 4, 1975 by Bill Gates and Paul Allen in Albuquerque, New Mexico.",
    "Satya Nadella became CEO of Microsoft on February 4, 2014.",
]
# Find and label the mentions in each document
response = client.recognize_entities(documents=documents)
for doc in response:
    for entity in doc.entities:
        # text is the mention, category is its label
        print(entity.text, entity.category)
```

From those sentences: Microsoft is Organization, April 4, 1975 is DateTime, Bill Gates and Paul Allen are Person, Albuquerque and New Mexico are Location, CEO is PersonType.

## Lab: get entities for each review

In `text-analysis.py`, add this under **Get entities**. The lab code omits `language`, so a French review is analyzed as English. Pass the language [03](03-detect-language.md#lab-get-the-language-of-each-review) detected:

```python
# Analyze the review in the language detected for it
entities = ai_client.recognize_entities(
    documents=[text],
    language=detectedLanguage.primary_language.iso6391_name,
)[0].entities
if len(entities) > 0:
    print("\nEntities")
    for entity in entities:
        print('\t{} ({})'.format(entity.text, entity.category))
```

Re-run. Each review lists the places, people, and dates it mentions.

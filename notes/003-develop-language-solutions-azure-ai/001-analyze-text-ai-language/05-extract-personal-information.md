# 05 Extract personally identifiable information (PII)

[Extract personally identifiable information (PII)](https://learn.microsoft.com/en-us/training/modules/analyze-text-ai-language/7-extract-personal-information?pivots=text)

- PII detection finds names, addresses, phones, emails, SSNs, credit cards, and also passwords, PINs, and ZIP codes.
- Each hit has a **category** and a **confidence_score**. You can set a threshold so only scores at or above it come back.
- The same call returns `redacted_text`, with each PII span replaced by asterisks.

```python
documents = [
    "John Smith works at Contoso Ltd. His email is john.smith@contoso.com and his phone number is 555-012-456.",
]
# Find personal details in each document
response = client.recognize_pii_entities(documents=documents, language="en")
for doc in response:
    for entity in doc.entities:
        print(entity.text, entity.category, entity.confidence_score)
    # Same text with every PII span masked
    print(doc.redacted_text)
```

John Smith is Person, the email is Email, the phone is PhoneNumber. `123-45-6789` is USSocialSecurityNumber.

## Lab: get PII for each review

In `text-analysis.py`, add this under **Get PII**:

```python
# Same language rule as entities: use the detected language
pii_result = ai_client.recognize_pii_entities(
    documents=[text],
    language=detectedLanguage.primary_language.iso6391_name,
)[0]
pii_entities = pii_result.entities
if len(pii_entities) > 0:
    print("\nPII Entities")
    for pii_entity in pii_entities:
        print('\t{} ({})'.format(pii_entity.text, pii_entity.category))
    # Safe-to-publish copy of the review
    print("Redacted Text:\n {}".format(pii_result.redacted_text))
```

Re-run. Reviews with names or contact details print them, then a redacted copy. Sending all reviews in one `documents=[...]` list is the batch form of the same three calls.

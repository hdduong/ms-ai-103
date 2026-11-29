# 04 Use the Content Understanding API

[Use the Content Understanding API](https://learn.microsoft.com/en-us/training/modules/analyze-content-ai/04-use-api?pivots=text)

- Clients call the Foundry resource endpoint. Send a key in the header, or use Entra through the Foundry SDK.
- Analyze is asynchronous. `POST ...:analyze` returns an operation id and `status: NotStarted`. Poll `GET .../analyzerResults/{id}` until the operation succeeds or fails.
- A URL goes in `inputs`. Raw bytes use the **analyzeBinary** operation instead.
- The finished JSON matches the schema. Confidence and `source` grounding are included when the analyzer was built with `estimateFieldSourceAndConfidence`. API version in this module: `2025-11-01`.

```http
POST {endpoint}/contentunderstanding/analyzers/{analyzer}:analyze?api-version=2025-11-01

{"inputs": [{"url": "https://host.com/doc.pdf"}]}
```

```http
Operation-Id: 1234abcd-1234-abcd-1234-abcd1234abcd
Operation-Location: {endpoint}/contentunderstanding/analyzerResults/1234abcd-1234-abcd-1234-abcd1234abcd?api-version=2025-11-01

{"id": "1234abcd-1234-abcd-1234-abcd1234abcd", "status": "NotStarted"}
```

```http
GET {endpoint}/contentunderstanding/analyzerResults/1234abcd-1234-abcd-1234-abcd1234abcd?api-version=2025-11-01
```

The analyzers built in [03](03-create-analyzer.md#lab-build-four-analyzers) are what `{analyzer}` names: `invoiceanalyzer`, `slideanalyzer`, `voicemailanalyzer`, and `meetinganalyzer`. [006](../006-analyze-content-ai-api/03-create-analyzer.md) creates one of these analyzers from Python instead of the studio.

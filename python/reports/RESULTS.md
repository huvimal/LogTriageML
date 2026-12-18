# LogTriageML — measured local run

Tiny authored IT logs, bag-of-words learned classifiers; no production log dataset or general incident-triage accuracy claim.

## Results

```json
{
  "accuracy": 1.0,
  "test_cases": [
    {
      "log": "host-unseen error disk allocation failed",
      "expected": 0,
      "prediction": 0
    },
    {
      "log": "host-unseen error storage capacity warning",
      "expected": 0,
      "prediction": 0
    },
    {
      "log": "host-unseen error authentication rejected",
      "expected": 1,
      "prediction": 1
    },
    {
      "log": "host-unseen error expired token detected",
      "expected": 1,
      "prediction": 1
    },
    {
      "log": "host-unseen error network packet dropped",
      "expected": 2,
      "prediction": 2
    },
    {
      "log": "host-unseen error connection retry timeout",
      "expected": 2,
      "prediction": 2
    }
  ],
  "training_records": 27,
  "checks": [
    "Host-separated evaluation",
    "Held-out phrase templates retained"
  ],
  "scope": "Tiny authored IT logs, bag-of-words learned classifiers; no production log dataset or general incident-triage accuracy claim."
}
```

Local experiment assertions passed. This does not establish production readiness or performance on real customer data. Source fingerprints and dependency versions are in results.json.

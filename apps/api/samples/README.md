# Sample documents

Each file exercises one branch of the input-type router (see `src/pipeline/router.js`):

| File | Path taken | Uses AI? |
|------|-----------|----------|
| `sample-ubl-invoice.xml` | **UBL detected — booked without AI** | No — parsed directly |
| `sample-invoice.pdf` | **Born-digital PDF — text layer + AI** | Yes — text layer → LLM |
| *(your own)* `receipt.jpg` | **Scan/photo — OCR + AI** | Yes — OCR → LLM |

`sample-invoice.pdf` is generated (not committed): run

```
node samples/generate-pdf.mjs
```

For the OCR path, drop any receipt photo (`.jpg`/`.png`) in this folder and upload it.

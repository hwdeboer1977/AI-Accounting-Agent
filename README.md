# AI Accounting Agent

Photograph or upload an invoice → it's OCR'd / parsed, the vendor, amounts and
**Dutch BTW** are extracted, you review and correct the fields, then **book** it.
A **web app** and a **mobile app** are both thin clients of one backend — the same
"clients converge on a single API" shape you'd build for a real B2B product, in
miniature.

> This is a **showcase demo**, not a commercial product. Scope is deliberately
> bounded (see [Scope](#scope--whats-mocked)).

---

## Architecture — one backend, two clients

```mermaid
flowchart LR
  web["🖥️ Web app<br/>(Next.js)"] --> api
  mobile["📱 Mobile app<br/>(Expo)"] --> api
  api["⚙️ API<br/>(Express)"] --> db[("🗃️ SQLite")]
  api --> pipe["Pipeline:<br/>route → extract → VAT"]
  pipe --> openai["OpenAI<br/>gpt-4.1-mini"]
```

Every client just uploads a document and polls for the result.
All the real work — routing by input type, OCR, LLM extraction, VAT reconciliation,
the audit trail — lives in the API.

### Input-type routing (the interesting bit)

The backend picks a path per document and shows which one it took:

| Input | Path label | Uses AI? |
|-------|-----------|----------|
| UBL e-invoice (XML) | **UBL detected — booked without AI** | No — parsed directly |
| Born-digital PDF | **Born-digital PDF — text layer + AI** | Text layer → LLM |
| Photo / scan | **Scan/photo — OCR + AI** | Tesseract OCR → LLM |

### Audit trail

Every invoice keeps the **original file**, the **raw machine extraction**
(immutable), and **every human correction** — visible on the review page.

---

## Repo layout (npm workspaces)

```
apps/
  api/        Express + better-sqlite3 — the one backend
    src/pipeline/   router · extract (OpenAI) · ubl · vat
    migrations/     001_init.sql (invoices · extractions · corrections)
    samples/        UBL, PDF, (drop your own receipt.jpg)
  web/        Next.js (App Router) + Tailwind + Recharts
                login · inbox+upload · split-pane review · dashboard
  mobile/     Expo (React Native) — camera → submit → poll → booked
```

---

## Prerequisites

- Node.js 18+ (uses global `fetch`/`FormData`)
- An **OpenAI API key** (only needed for the PDF/photo paths; UBL works without one)

## Setup

Each app is self-contained (its own `node_modules`). Install all three at once:

```bash
npm run install:all
# …or individually:
cd apps/api && npm install
cd apps/web && npm install
cd apps/mobile && npm install
```

Copy the env templates and fill them in:

```bash
cp apps/api/.env.example      apps/api/.env        # add OPENAI_API_KEY
cp apps/web/.env.example      apps/web/.env        # optional — defaults to localhost:4000
cp apps/mobile/.env.example   apps/mobile/.env     # set your LAN IP for a real device
```

Demo login (both clients): **demo@accounting.dev** / **demo1234** (change in `apps/api/.env`).

## Run

```bash
npm run dev:api        # http://localhost:4000
npm run dev:web        # http://localhost:3000
npm run dev:mobile     # Expo — scan the QR with Expo Go

# generate the sample born-digital PDF (once):
node apps/api/samples/generate-pdf.mjs
```

---

## The 90-second demo loop

1. On your **phone**, open the mobile app, snap a *bonnetje*.
2. Watch it appear **processed** in the **web** inbox (`/`).
3. Open it — original on the left, extracted fields on the right — **correct one field**.
4. Click **Book**. (Optionally hit *Export to Moneybird* to see the real API payload.)
5. Open the **Dashboard** — totals and the **BTW 21/9/0%** breakdown update.

That loop across two devices is the whole pitch.

---

## Deploy

Runs on one small VM (~$5/mo) via Docker — API + web in containers, SQLite + files
on a persistent volume, optional Caddy for automatic HTTPS:

```bash
cp .env.example .env          # set OPENAI_API_KEY, JWT_SECRET, PUBLIC_API_URL
docker compose up -d --build              # HTTP by IP
# docker compose --profile tls up -d --build   # HTTPS on a domain
```

Full walkthrough (VM setup, DNS, backups, pointing the mobile app at it):
[`deploy/DEPLOY.md`](deploy/DEPLOY.md).

## Scope — what's mocked

Deliberately **not** built (it's a demo):

- **No multi-tenancy** — one demo account with login.
- **Moneybird export is mocked** — it builds the *correct* purchase-invoice payload
  and shows it; it doesn't POST anywhere. Wire a real token to make it live.
- **No email ingestion** — noted in the UI as "also available via email-in".
- **No payments / subscriptions**, no on-device receipt cropping.

## Tech notes

- **DB is SQLite** via `better-sqlite3`, behind a thin `apps/api/src/db.js`. Raw SQL,
  no ORM. Swapping to Postgres is localized to that one module + the store.
- PDF text extraction uses **`unpdf`** (a maintained pdf.js build).
- LLM extraction is **OpenAI `gpt-4.1-mini`** with a strict JSON schema.

## License

MIT

# ViewBox Lite

A small archive viewer with permission-aware AI Q&A. It shows the pattern behind a legacy-data archive:
search and browse records archived from old systems (SAP, Oracle EBS, AS/400, Lotus Notes), read them, and ask
questions that are answered **only from documents the user is allowed to see**, with citations.

## Stack
- **web/**: Angular 22, standalone components, signals, `httpResource`, `linkedSignal`, new control flow
- **api/**: ASP.NET Core 10, EF Core (in-memory), DI, typed `HttpClient`, rate limiting
- **AI**: Google Gemini over REST (structured JSON output). Behind an `IChatModel` interface, so a different model (e.g. Azure OpenAI) is one class.
- **Tests**: 12 xUnit tests (API, fake model, no key needed) and 7 Vitest specs (UI)

## How the AI answer is made
1. Permission filter runs in the database query, **before** retrieval. A document the user cannot see never reaches the prompt.
2. Keyword retrieval picks the top 4 documents (stand-in for BM25 + vector hybrid search).
3. The prompt marks document text as untrusted data. Title and body are HTML-encoded so they cannot close the `<document>` tag.
4. The model returns JSON `{answer, sources}`. Cited ids are checked against the documents actually sent. Invented ids are dropped.
5. If nothing matches, the model is not called. Overload (429/5xx) is retried with backoff. Failures return a clean 503.
6. The audit log records role, question length and cited ids. Question text stays out of logs.

## Run
```bash
# terminal 1: API (AI is optional; without a key /api/ask returns 503 and the rest works)
cd api
export GEMINI_API_KEY=your_key      # from https://aistudio.google.com/apikey
dotnet run                          # http://localhost:5234

# terminal 2: UI
cd web && npm install && npm start  # http://localhost:4200
```
Optional: `GEMINI_MODEL` (default `gemini-3.5-flash-lite`).

## Test
```bash
cd api.tests && dotnet test
cd web && npx ng test --watch=false
```

## Roles
Switch between **Viewer** and **Auditor** in the header. Viewers cannot see Confidential documents. A forbidden
document returns 404, not 403, so its existence is not revealed.

## Known limits (on purpose)
- The role comes from an `X-Role` header. That is a stand-in. Real auth (JWT or Azure AD) must replace it.
- In-memory data. For real use: MySQL/PostgreSQL, plus an ingestion pipeline.
- Retrieval is keyword scoring. A production archive needs full-text or hybrid search and an evaluation set.
- Rate limit is per IP. Per-user limits and a response cache would come with real auth.
- Text-to-SQL over structured archive data is not included. It would need a read-only DB user and a SELECT-only validator.

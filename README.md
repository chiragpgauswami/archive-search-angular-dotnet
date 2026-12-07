# ViewBox Lite

**A small archive viewer where an AI answers questions only from the documents you are allowed to see.**

Built with **Angular 22** (signals) and **ASP.NET Core 10**, with **Google Gemini** for answers.
It is a compact version of the idea behind a legacy-data archive viewer: records archived from old systems, searchable, readable, and now askable, without leaking anything across permission levels.

![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![.NET](https://img.shields.io/badge/.NET-10-512BD4?logo=dotnet&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-1E7A68)
![Tests](https://img.shields.io/badge/tests-12%20API%20%2B%207%20UI-2EA44F)

### Watch the 90-second walkthrough
**[Video: search, roles, AI answers and the system design](https://drive.google.com/file/d/1div00V914cmrPPwQHSuze4tsm3GA4fqS/view?usp=drivesdk)**

![Auditor asks a question and gets a cited answer](docs/ask-auditor.png)

---

## What it does

| | |
|---|---|
| **Search and browse** | Full-text search, filters by category and source system (SAP ECC, Oracle EBS, AS/400, Lotus Notes), paged results, full record view. |
| **Two roles** | **Viewer** sees 10 of 16 records. **Auditor** sees all 16, including *Confidential* ones. |
| **Ask the archive** | Ask a question in plain words. The answer comes with clickable citations to the source records. |
| **Safe by design** | The permission filter runs before the AI sees anything. A forbidden record returns 404, so its existence is not revealed. |

**Example.** Both roles ask: *"What notice is needed to terminate the Northwind agreement?"*

| Auditor | Viewer |
|---|---|
| "90 days written notice", cited from record #2. | "The documents do not contain this." No leak, no invented answer. |

![Viewer gets an honest refusal](docs/ask-viewer.png)

## How one answer is made

```mermaid
flowchart LR
    UI["Angular UI<br/>signals + httpResource"] --> API["ASP.NET Core API<br/>rate limit, DI"]
    API --> PERM["Permission filter<br/>in the database query"]
    PERM --> RET["Retrieval<br/>top 4 documents"]
    RET --> LLM["Gemini<br/>behind IChatModel"]
    LLM --> CITE["Citation check<br/>cited id must be a sent id"]
    CITE --> UI
    API -. audit log .-> LOG[("role, length,<br/>cited ids")]
```

1. **Permission filter first.** Only documents the role may see are loaded. A confidential record never reaches the prompt, the snippets, the counts or the logs.
2. **Retrieval.** Keyword scoring picks the 4 best matches (a stand-in for BM25 + vector hybrid search).
3. **Grounded prompt.** Document text is marked as untrusted data and HTML-encoded, so it cannot close the `<document>` tag or give orders.
4. **Structured answer.** Gemini returns JSON `{answer, sources}`. Any cited id that was not actually sent is dropped.
5. **Safe failures.** No match means no model call. Overload (429/5xx) is retried with backoff. Anything else returns a clean 503.

## Guardrails

- Permission filter in the DB query, before retrieval and before the model.
- 404 (not 403) for forbidden records.
- Prompt-injection defence: untrusted-data instruction plus encoding.
- Citation validation against the documents actually sent.
- Rate limit on `/api/ask` (10 per minute per client).
- Audit log with role, question length and cited ids. Raw question text stays out of logs.
- API key read from the environment only, sent in a header, never logged.

## Tech

| Layer | Choice |
|---|---|
| UI | Angular 22, standalone components, signals, `httpResource`, `linkedSignal`, new control flow |
| API | ASP.NET Core 10, controllers, DI, typed `HttpClient`, rate limiting, EF Core (in-memory) |
| AI | Google Gemini over REST with structured JSON output, behind an `IChatModel` interface (swap in Azure OpenAI by writing one class) |
| Tests | 12 xUnit tests with a fake model (no key needed) and 7 Vitest specs |

## Run it

You need the .NET 10 SDK and Node 20+.

```bash
# terminal 1: API (AI is optional; without a key, /api/ask returns 503 and the rest works)
cd api
export GEMINI_API_KEY=your_key      # free key: https://aistudio.google.com/apikey
dotnet run                          # http://localhost:5234

# terminal 2: UI
cd web
npm install
npm start                           # http://localhost:4200
```

Optional: set `GEMINI_MODEL` (default `gemini-3.5-flash-lite`).

## Test

```bash
cd api.tests && dotnet test
cd web && npx ng test --watch=false
```

## Project layout

```
api/            ASP.NET Core API (controllers, Gemini client, ask service, access rules, seed data)
api.tests/      xUnit tests (permissions, citations, failures, paging)
web/            Angular app (search bar, list, detail, ask panel, API service)
docs/           screenshots
```

## Honest limits

This is a demo of the pattern, not a finished product.

- The role comes from an `X-Role` header. Real auth (JWT or Azure AD) must replace it.
- Data is in memory. A real archive needs MySQL or PostgreSQL and an ingestion pipeline.
- Retrieval is keyword scoring. Production needs full-text or hybrid search and an evaluation set.
- Rate limiting is per IP. Per-user limits and caching would come with real auth.
- Text-to-SQL over structured data is not included. It would need a read-only database user and a SELECT-only validator.

## Next steps

1. Real authentication and per-document permissions.
2. Hybrid search (BM25 + embeddings) with an evaluation set.
3. Text-to-SQL over structured archive data, read-only and validated.
4. Streaming answers and an answer cache.
5. EU-region model hosting option (Azure OpenAI) for data-residency needs.

## Author

Built by **Chirag Gauswami**. Open to full-stack and AI engineering roles.

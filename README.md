# Archive Search: Angular signals + ASP.NET Core

Small full-stack demo built to show the pattern behind a document-archive viewer:
debounced search, server-side paging, tested on both sides.

## Stack
- **web/**: Angular 22, standalone component, signals, `httpResource`, new control flow (`@if`, `@for`)
- **api/**: ASP.NET Core 10 controller, EF Core (in-memory), DI, CORS, `AsNoTracking`, projection to DTO
- **api.tests/**: xUnit + `WebApplicationFactory` (2 tests). **web/** has 2 Vitest specs.

## How it fits together
- `query` and `page` are writable signals. Typing is debounced (300 ms) with RxJS, then converted back to a signal.
- `httpResource` re-fetches when the debounced query or page changes and drops stale requests. No manual subscribe or unsubscribe.
- Page count and prev/next state are `computed()` signals.
- API clamps `page` and `pageSize`, filters case-insensitively, orders deterministically (`CreatedAt desc, Id`) so pages never overlap.

## Run
```bash
# terminal 1
cd api && dotnet run          # http://localhost:5234

# terminal 2
cd web && npm install && npm start   # http://localhost:4200
```

## Test
```bash
cd api.tests && dotnet test
cd web && npx ng test --watch=false
```

## Known limits (on purpose, to keep it small)
- In-memory data, so no persistence. Swap `UseInMemoryDatabase` for `UseMySql` or `UseNpgsql` for a real DB.
- Search is `LIKE`-style contains. A real archive would use full-text or hybrid (BM25 + vector) search.
- No auth. A real archive must filter by permissions before returning anything.

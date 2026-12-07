using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController(AppDbContext db) : ControllerBase
{
    private IQueryable<ArchiveDocument> Visible()
    {
        var allowed = Access.Allowed(Request.Headers[Access.Header]);
        return db.Documents.AsNoTracking().Where(d => allowed.Contains(d.Classification));
    }

    [HttpGet]
    public async Task<PagedResult<DocumentSummary>> Search(
        string? q, string? category, string? source, int page = 1, int pageSize = 10, CancellationToken ct = default)
    {
        page = Math.Clamp(page, 1, 100_000);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var query = Visible();
        if (!string.IsNullOrWhiteSpace(category)) query = query.Where(d => d.Category == category);
        if (!string.IsNullOrWhiteSpace(source)) query = query.Where(d => d.SourceSystem == source);
        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim().ToLower();
            query = query.Where(d => d.Title.ToLower().Contains(term) || d.Body.ToLower().Contains(term));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(d => d.ArchivedOn).ThenBy(d => d.Id)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(d => new DocumentSummary(d.Id, d.Title, d.SourceSystem, d.Category, d.Classification,
                d.ArchivedOn, d.Body.Length > 110 ? d.Body.Substring(0, 110) + "…" : d.Body))
            .ToListAsync(ct);

        return new PagedResult<DocumentSummary>(items, total, page, pageSize);
    }

    [HttpGet("facets")]
    public async Task<object> Facets(CancellationToken ct) => new
    {
        categories = await Visible().Select(d => d.Category).Distinct().OrderBy(x => x).ToListAsync(ct),
        sources = await Visible().Select(d => d.SourceSystem).Distinct().OrderBy(x => x).ToListAsync(ct),
    };

    // A document the caller may not see is a 404, not a 403: its existence is not revealed.
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ArchiveDocument>> Get(int id, CancellationToken ct)
    {
        var doc = await Visible().FirstOrDefaultAsync(d => d.Id == id, ct);
        return doc is null ? NotFound() : doc;
    }
}

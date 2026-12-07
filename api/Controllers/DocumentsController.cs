using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<PagedResult<DocumentDto>> Get(
        string? q, int page = 1, int pageSize = 10, CancellationToken ct = default)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, 50);

        var query = db.Documents.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(q))
        {
            var term = q.Trim().ToLower();
            query = query.Where(d => d.Title.ToLower().Contains(term) || d.Snippet.ToLower().Contains(term));
        }

        var total = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(d => d.CreatedAt).ThenBy(d => d.Id)
            .Skip((page - 1) * pageSize).Take(pageSize)
            .Select(d => new DocumentDto(d.Id, d.Title, d.Category, d.Snippet))
            .ToListAsync(ct);

        return new PagedResult<DocumentDto>(items, total, page, pageSize);
    }
}

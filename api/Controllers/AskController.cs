using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
public class AskController(AppDbContext db, AskService ask, ILogger<AskController> log) : ControllerBase
{
    [HttpPost]
    [EnableRateLimiting("ask")]
    public async Task<ActionResult<AskResponse>> Post(AskRequest req, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(req.Question) || req.Question.Length > 500)
            return BadRequest(new { error = "Question must be 1-500 characters." });

        var allowed = Access.Allowed(Request.Headers[Access.Header]);
        var role = Access.Normalize(Request.Headers[Access.Header]);   // fixed vocabulary: safe to log
        // Permission filter runs here, before retrieval and before the model sees anything.
        var permitted = await db.Documents.AsNoTracking().Where(d => allowed.Contains(d.Classification)).ToListAsync(ct);

        try
        {
            var result = await ask.AskAsync(permitted, req.Question, ct);
            // Audit line: who asked, how long the question was, which documents were cited. Raw text stays out of logs.
            log.LogInformation("AUDIT ask role={Role} qlen={Length} cited=[{Ids}]",
                role, req.Question.Length, string.Join(",", result.Citations.Select(c => c.Id)));
            return result;
        }
        catch (AiUnavailableException e)
        {
            log.LogWarning("AUDIT ask failed role={Role}: {Reason}", role, e.Message);
            return StatusCode(503, new { error = e.Message });
        }
    }
}

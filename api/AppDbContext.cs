using Microsoft.EntityFrameworkCore;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Document> Documents => Set<Document>();

    public static void Seed(AppDbContext db)
    {
        string[] categories = ["Invoice", "Contract", "Report", "Email", "Audit"];
        string[] topics = ["SAP archive", "legacy ERP export", "tax filing", "supplier agreement", "retention policy",
            "GDPR request", "quarterly ledger", "migration plan", "access review", "ViewBox index"];
        var docs = Enumerable.Range(1, 60).Select(i => new Document(
            i,
            $"{categories[i % categories.Length]} #{i}: {topics[i % topics.Length]}",
            categories[i % categories.Length],
            $"Archived record {i} about {topics[(i * 3) % topics.Length]}.",
            new DateTime(2026, 1, 1).AddDays(i)));
        db.Documents.AddRange(docs);
        db.SaveChanges();
    }
}

public enum Classification { Public, Internal, Confidential }

public class ArchiveDocument
{
    public int Id { get; init; }
    public required string Title { get; init; }
    public required string SourceSystem { get; init; }   // legacy system it was archived from
    public required string Category { get; init; }
    public Classification Classification { get; init; }
    public DateOnly ArchivedOn { get; init; }
    public DateOnly RetainUntil { get; init; }
    public required string Body { get; init; }
}

public record DocumentSummary(int Id, string Title, string SourceSystem, string Category,
    Classification Classification, DateOnly ArchivedOn, string Snippet);

public record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize);

public record AskRequest(string Question);
public record Citation(int Id, string Title);
public record AskResponse(string Answer, IReadOnlyList<Citation> Citations);

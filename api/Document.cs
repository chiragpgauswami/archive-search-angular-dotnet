public record Document(int Id, string Title, string Category, string Snippet, DateTime CreatedAt);

public record DocumentDto(int Id, string Title, string Category, string Snippet);

public record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize);

/// <summary>
/// Role -> what it may see. The role comes from the X-Role header, which is a stand-in for real auth.
/// Permission is applied in the database query, so retrieval and the LLM never see a forbidden document.
/// </summary>
public static class Access
{
    public const string Header = "X-Role";

    public static string Normalize(string? role) =>
        string.Equals(role?.Trim(), "auditor", StringComparison.OrdinalIgnoreCase) ? "auditor" : "viewer";

    public static Classification[] Allowed(string? role) => Normalize(role) switch
    {
        "auditor" => [Classification.Public, Classification.Internal, Classification.Confidential],
        _ => [Classification.Public, Classification.Internal],   // unknown role = least privilege
    };
}

using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

public class DocumentsApiTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _http = factory.CreateClient();

    [Fact]
    public async Task Search_filters_case_insensitively()
    {
        var r = await _http.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?q=SAP");
        Assert.NotEmpty(r!.Items);
        Assert.All(r.Items, d => Assert.Contains("sap", (d.Title + d.Snippet).ToLower()));
    }

    [Fact]
    public async Task Paging_clamps_bad_input_and_does_not_overlap()
    {
        var bad = await _http.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?page=-5&pageSize=9999");
        Assert.Equal(1, bad!.Page);
        Assert.Equal(50, bad.PageSize);

        var p1 = await _http.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?page=1&pageSize=5");
        var p2 = await _http.GetFromJsonAsync<PagedResult<DocumentDto>>("/api/documents?page=2&pageSize=5");
        Assert.Empty(p1!.Items.Select(d => d.Id).Intersect(p2!.Items.Select(d => d.Id)));
    }
}

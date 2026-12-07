using System.Threading.RateLimiting;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddDbContext<AppDbContext>(o => o.UseInMemoryDatabase("archive"));
builder.Services.Configure<GeminiOptions>(o =>
{
    // Key comes from env (GEMINI_API_KEY) or user-secrets / config (Gemini:ApiKey). Never from source.
    builder.Configuration.GetSection("Gemini").Bind(o);
    o.ApiKey ??= builder.Configuration["GEMINI_API_KEY"];
    if (builder.Configuration["GEMINI_MODEL"] is { Length: > 0 } m) o.Model = m;
});
builder.Services.AddHttpClient<IChatModel, GeminiClient>(c => c.Timeout = TimeSpan.FromSeconds(45));
builder.Services.AddScoped<AskService>();
builder.Services.AddRateLimiter(o =>
{
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    // Protects the model quota. Per-client limit by IP; use user id once real auth exists.
    o.AddPolicy("ask", ctx => RateLimitPartition.GetFixedWindowLimiter(
        ctx.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 10, Window = TimeSpan.FromMinutes(1) }));
});
builder.Services.AddCors(o => o.AddDefaultPolicy(p =>
    p.WithOrigins("http://localhost:4200").AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

using (var scope = app.Services.CreateScope())
    SeedData.Load(scope.ServiceProvider.GetRequiredService<AppDbContext>());

app.UseCors();
app.UseRateLimiter();
app.MapControllers();
app.Run();

public partial class Program;

using Microsoft.EntityFrameworkCore;
using ApiServer.Data;
using ApiServer;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.ConfigureKestrel(serverOptions => {
    serverOptions.ListenLocalhost(5002);
});

builder.Services.AddHostedService<KeepAliveService>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Resolve database path relative to the project content root so it works
// whether you run via "dotnet run" or the compiled .exe directly.
var dbPath = Path.GetFullPath(
    Path.Combine(builder.Environment.ContentRootPath, "..", "..", "Database", "skybook.db"));
Directory.CreateDirectory(Path.GetDirectoryName(dbPath)!);
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite($"Data Source={dbPath}"));

// CORS: allow any localhost origin so the frontend always connects
// regardless of which port Vite assigns.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.SetIsOriginAllowed(origin =>
            origin.StartsWith("http://localhost") ||
            origin.StartsWith("https://localhost") ||
            origin.StartsWith("http://127.0.0.1") ||
            origin.StartsWith("https://127.0.0.1"))
            .AllowAnyMethod()
            .AllowAnyHeader()
            .AllowCredentials();
    });
});

var app = builder.Build();

// Run migrations and seed on startup
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.Migrate();
    DbSeeder.SeedAsync(db).GetAwaiter().GetResult();
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// NOTE: UseHttpsRedirection intentionally removed.
// It caused POST requests (login/signup) to be 307-redirected from HTTP to
// HTTPS, losing the request body and breaking CORS preflight — the root
// cause of registration and login failing. Use a reverse proxy for HTTPS
// in production instead.

app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();
await app.RunAsync();

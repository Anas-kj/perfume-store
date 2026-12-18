using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;
using PerfumeStore.Api.Features.Auth;
using PerfumeStore.Api.Features.Orders;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------------------------------------------- configuration

builder.Services.Configure<JwtSettings>(
    builder.Configuration.GetSection(JwtSettings.SectionName));

var jwtSettings = builder.Configuration.GetSection(JwtSettings.SectionName).Get<JwtSettings>()
    ?? throw new InvalidOperationException("The 'Jwt' configuration section is missing.");

if (string.IsNullOrWhiteSpace(jwtSettings.Key) || jwtSettings.Key.Length < 32)
{
    throw new InvalidOperationException(
        "Jwt:Key must be set and at least 32 characters long. " +
        "Set it with: dotnet user-secrets set \"Jwt:Key\" \"<a long random string>\"");
}

var corsOrigins = builder.Configuration
    .GetSection("Cors:AllowedOrigins").Get<string[]>() ?? ["http://localhost:5173"];

// ---------------------------------------------------------------- services

// Provider is chosen by configuration so the team can develop on SQLite (no server to
// install, works on macOS) and submit/demo on SQL Server, which the brief requires.
// Each provider has its own migration set under Data/Migrations/<Provider>.
var databaseProvider = builder.Configuration["Database:Provider"] ?? "Sqlite";

switch (databaseProvider.ToLowerInvariant())
{
    case "sqlserver":
        builder.Services.AddDbContext<SqlServerAppDbContext>(options =>
            options.UseSqlServer(builder.Configuration.GetConnectionString("SqlServer")));
        builder.Services.AddScoped<AppDbContext>(sp =>
            sp.GetRequiredService<SqlServerAppDbContext>());
        break;

    case "sqlite":
        builder.Services.AddDbContext<SqliteAppDbContext>(options =>
            options.UseSqlite(builder.Configuration.GetConnectionString("Sqlite")));
        builder.Services.AddScoped<AppDbContext>(sp =>
            sp.GetRequiredService<SqliteAppDbContext>());
        break;

    default:
        throw new InvalidOperationException(
            $"Unknown Database:Provider '{databaseProvider}'. Use 'Sqlite' or 'SqlServer'.");
}

builder.Services.AddHttpContextAccessor();
builder.Services.AddScoped<ICurrentUser, CurrentUser>();
builder.Services.AddSingleton<IJwtTokenService, JwtTokenService>();
builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
builder.Services.AddScoped<AuthService>();
builder.Services.AddScoped<OrderService>();

builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));

// Model-binding failures become a 400 with the same field-keyed shape that the
// domain exceptions produce, so the frontend has exactly one error format to parse.
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = context =>
    {
        // ModelState keys come through as the C# property name ("Email"), while domain
        // exceptions raise camelCase keys ("email"). Normalising here means the frontend
        // has exactly one casing convention to map onto its form fields.
        var errors = context.ModelState
            .Where(entry => entry.Value is { Errors.Count: > 0 })
            .ToDictionary(
                entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key),
                entry => entry.Value!.Errors
                    .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage)
                        ? "This value is not valid."
                        : e.ErrorMessage)
                    .ToArray());

        var problem = new ValidationProblemDetails(errors)
        {
            Status = StatusCodes.Status400BadRequest,
            Title = "Validation failed",
            Detail = "One or more fields need your attention.",
            Instance = context.HttpContext.Request.Path
        };

        return new BadRequestObjectResult(problem)
        {
            ContentTypes = { "application/problem+json" }
        };
    };
});

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwtSettings.Issuer,
            ValidAudience = jwtSettings.Audience,
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(jwtSettings.Key)),
            ClockSkew = TimeSpan.FromMinutes(1)
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
    options.AddDefaultPolicy(policy => policy
        .WithOrigins(corsOrigins)
        .AllowAnyHeader()
        .AllowAnyMethod()));

builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer((document, _, _) =>
    {
        // Adds the "Authorize" button to the Swagger UI so protected endpoints can be
        // exercised with a real token during the demo.
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();
        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description = "Paste the token returned by POST /api/auth/login."
        };

        document.Security ??= new List<OpenApiSecurityRequirement>();
        document.Security.Add(new OpenApiSecurityRequirement
        {
            [new OpenApiSecuritySchemeReference("Bearer", document)] = new List<string>()
        });

        return Task.CompletedTask;
    }));

var app = builder.Build();

// ---------------------------------------------------------------- pipeline

// Registered first so it wraps everything downstream.
app.UseAppExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.SwaggerEndpoint("/openapi/v1.json", "Perfume Store API v1");
        options.RoutePrefix = "swagger";
    });
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ---------------------------------------------------------------- startup

await using (var scope = app.Services.CreateAsyncScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var hasher = scope.ServiceProvider.GetRequiredService<IPasswordHasher<User>>();
    var logger = scope.ServiceProvider.GetRequiredService<ILogger<Program>>();

    logger.LogInformation("Applying {Provider} migrations...", databaseProvider);
    await db.Database.MigrateAsync();

    logger.LogInformation("Seeding database...");
    await DbSeeder.SeedAsync(db, hasher);

    logger.LogInformation("Database ready ({Provider}).", databaseProvider);
}

app.Run();

/// <summary>Exposed so the integration/unit test project can reference the entry assembly.</summary>
public partial class Program;

using Microsoft.OpenApi;

namespace PerfumeStore.Api.Common.Startup;

public static class SwaggerSetup
{
    private const string Bearer = "Bearer";

    public static IServiceCollection AddSwaggerDocument(this IServiceCollection services)
        => services.AddOpenApi(options =>
            options.AddDocumentTransformer((document, _, _) =>
            {
                document.Components ??= new OpenApiComponents();
                document.Components.SecuritySchemes ??=
                    new Dictionary<string, IOpenApiSecurityScheme>();
                document.Components.SecuritySchemes[Bearer] = new OpenApiSecurityScheme
                {
                    Type = SecuritySchemeType.Http,
                    Scheme = "bearer",
                    BearerFormat = "JWT",
                    Description = "Paste the token returned by POST /api/auth/login."
                };

                document.Security ??= new List<OpenApiSecurityRequirement>();
                document.Security.Add(new OpenApiSecurityRequirement
                {
                    [new OpenApiSecuritySchemeReference(Bearer, document)] = new List<string>()
                });

                return Task.CompletedTask;
            }));

    public static void UseSwaggerPage(this WebApplication app)
    {
        app.MapOpenApi();
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/openapi/v1.json", "Perfume Store API v1");
            options.RoutePrefix = "swagger";
        });
    }
}

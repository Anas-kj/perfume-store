using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using PerfumeStore.Api.Common.Errors;

namespace PerfumeStore.Api.Common.Errors;

/// <summary>
/// Single exit point for every unhandled exception. Known domain exceptions become their
/// intended status with a field-keyed body; anything else is logged in full server-side and
/// returned as a generic 500 so internals never reach the client.
/// </summary>
public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    private static readonly JsonSerializerOptions JsonOptions =
        new(JsonSerializerDefaults.Web);

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await WriteProblemAsync(context, ex);
        }
    }

    private async Task WriteProblemAsync(HttpContext context, Exception ex)
    {
        if (context.Response.HasStarted)
        {
            logger.LogError(ex, "Exception thrown after the response had already started.");
            return;
        }

        var (status, title, detail, errors) = Describe(ex);

        if (status >= 500)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}",
                context.Request.Method, context.Request.Path);
        }
        else
        {
            logger.LogInformation("{Status} on {Method} {Path}: {Message}",
                status, context.Request.Method, context.Request.Path, ex.Message);
        }

        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";

        object problem = errors is null
            ? new ProblemDetails
            {
                Status = status,
                Title = title,
                Detail = detail,
                Instance = context.Request.Path
            }
            : new ValidationProblemDetails(errors)
            {
                Status = status,
                Title = title,
                Detail = detail,
                Instance = context.Request.Path
            };

        await context.Response.WriteAsync(JsonSerializer.Serialize(problem, JsonOptions));
    }

    private static (int Status, string Title, string Detail, IDictionary<string, string[]>? Errors)
        Describe(Exception ex) => ex switch
    {
        DomainValidationException e =>
            (e.StatusCode, "Validation failed", e.Message, e.Errors),
        ConflictException e =>
            (e.StatusCode, "Conflict", e.Message, e.Errors),
        AppException e =>
            (e.StatusCode, ReasonFor(e.StatusCode), e.Message, null),
        _ => (StatusCodes.Status500InternalServerError, "Server error",
              "An unexpected error occurred. Please try again.", null)
    };

    private static string ReasonFor(int status) => status switch
    {
        StatusCodes.Status404NotFound => "Not found",
        StatusCodes.Status403Forbidden => "Forbidden",
        _ => "Request failed"
    };
}

public static class ExceptionMiddlewareExtensions
{
    public static IApplicationBuilder UseAppExceptionHandler(this IApplicationBuilder app)
        => app.UseMiddleware<ExceptionMiddleware>();
}

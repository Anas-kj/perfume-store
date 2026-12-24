using System.Text.Json;
using Microsoft.AspNetCore.Mvc;

namespace PerfumeStore.Api.Common.Errors;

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

        var known = ex as AppException;
        var status = known?.StatusCode ?? StatusCodes.Status500InternalServerError;

        if (known is null)
        {
            logger.LogError(ex, "Unhandled exception on {Method} {Path}",
                context.Request.Method, context.Request.Path);
        }
        else
        {
            logger.LogInformation("{Status} on {Method} {Path}: {Message}",
                status, context.Request.Method, context.Request.Path, ex.Message);
        }

        var problem = known?.Errors is { } errors
            ? new ValidationProblemDetails(errors)
            : new ProblemDetails();

        problem.Status = status;
        problem.Title = known?.Title ?? "Server error";
        problem.Detail = known?.Message ?? "An unexpected error occurred. Please try again.";
        problem.Instance = context.Request.Path;

        context.Response.StatusCode = status;
        context.Response.ContentType = "application/problem+json";
        await context.Response.WriteAsync(
            JsonSerializer.Serialize(problem, problem.GetType(), JsonOptions));
    }
}

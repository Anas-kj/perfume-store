namespace PerfumeStore.Api.Common.Errors;

/// <summary>Base for exceptions that map to a deliberate HTTP status rather than a 500.</summary>
public abstract class AppException(string message) : Exception(message)
{
    public abstract int StatusCode { get; }
}

public class NotFoundException(string message) : AppException(message)
{
    public override int StatusCode => StatusCodes.Status404NotFound;
}

public class ForbiddenException(string message = "You do not have access to this resource.")
    : AppException(message)
{
    public override int StatusCode => StatusCodes.Status403Forbidden;
}

public class ConflictException(string message) : AppException(message)
{
    public override int StatusCode => StatusCodes.Status409Conflict;

    /// <summary>Field-keyed errors so the frontend can render the message under the
    /// specific input that caused it, not in a generic banner.</summary>
    public IDictionary<string, string[]>? Errors { get; init; }
}

public class DomainValidationException : AppException
{
    public DomainValidationException(string message) : base(message) { }

    public DomainValidationException(string field, string message) : base(message)
        => Errors = new Dictionary<string, string[]> { [field] = [message] };

    public override int StatusCode => StatusCodes.Status400BadRequest;
    public IDictionary<string, string[]>? Errors { get; init; }
}

namespace PerfumeStore.Api.Common.Errors;

public abstract class AppException(string message, string? field = null) : Exception(message)
{
    public abstract int StatusCode { get; }
    public abstract string Title { get; }

    public IDictionary<string, string[]>? Errors { get; } = field is null
        ? null
        : new Dictionary<string, string[]> { [field] = [message] };
}

public class NotFoundException(string message) : AppException(message)
{
    public override int StatusCode => StatusCodes.Status404NotFound;
    public override string Title => "Not found";
}

public class ForbiddenException(string message) : AppException(message)
{
    public override int StatusCode => StatusCodes.Status403Forbidden;
    public override string Title => "Forbidden";
}

public class ConflictException : AppException
{
    public ConflictException(string message) : base(message) { }
    public ConflictException(string field, string message) : base(message, field) { }

    public override int StatusCode => StatusCodes.Status409Conflict;
    public override string Title => "Conflict";
}

public class DomainValidationException : AppException
{
    public DomainValidationException(string message) : base(message) { }
    public DomainValidationException(string field, string message) : base(message, field) { }

    public override int StatusCode => StatusCodes.Status400BadRequest;
    public override string Title => "Validation failed";
}

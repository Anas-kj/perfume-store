using System.Security.Claims;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Common.Auth;

/// <summary>Reads the authenticated caller out of the JWT claims.</summary>
public interface ICurrentUser
{
    int? Id { get; }
    bool IsAdmin { get; }
    int RequireId();
}

public class CurrentUser(IHttpContextAccessor accessor) : ICurrentUser
{
    private ClaimsPrincipal? Principal => accessor.HttpContext?.User;

    public int? Id =>
        int.TryParse(Principal?.FindFirstValue(ClaimTypes.NameIdentifier), out var id)
            ? id
            : null;

    public bool IsAdmin => Principal?.IsInRole(nameof(UserRole.Admin)) ?? false;

    public int RequireId() => Id
        ?? throw new ForbiddenException("You must be signed in to perform this action.");
}

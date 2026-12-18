using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PerfumeStore.Api.Common.Auth;

namespace PerfumeStore.Api.Features.Auth;

[ApiController]
[Route("api/auth")]
public class AuthController(AuthService service, ICurrentUser currentUser) : ControllerBase
{
    [HttpPost("register")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Register(
        RegisterRequest request, CancellationToken ct)
        => Ok(await service.RegisterAsync(request, ct));

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> Login(
        LoginRequest request, CancellationToken ct)
        => Ok(await service.LoginAsync(request, ct));

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<UserDto>> Me(CancellationToken ct)
        => Ok(await service.GetCurrentAsync(currentUser.RequireId(), ct));
}

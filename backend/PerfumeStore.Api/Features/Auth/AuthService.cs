using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Auth;

public class AuthService(
    AppDbContext db,
    IJwtTokenService tokens,
    IPasswordHasher<User> hasher)
{
    public async Task<AuthResponse> RegisterAsync(RegisterRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();

        if (await db.Users.AnyAsync(u => u.Email == email, ct))
        {
            // Field-keyed so the frontend renders this under the email input.
            throw new ConflictException("That email is already registered.")
            {
                Errors = new Dictionary<string, string[]>
                {
                    ["email"] = ["That email is already registered."]
                }
            };
        }

        var user = new User
        {
            Email = email,
            FullName = request.FullName.Trim(),
            Role = UserRole.Customer
        };
        user.PasswordHash = hasher.HashPassword(user, request.Password);

        db.Users.Add(user);
        await db.SaveChangesAsync(ct);

        return BuildResponse(user);
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email, ct);

        // Same message whether the email is unknown or the password is wrong, so the
        // endpoint cannot be used to enumerate registered accounts.
        if (user is null)
            throw new DomainValidationException("Email or password is incorrect.");

        var result = hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
        if (result == PasswordVerificationResult.Failed)
            throw new DomainValidationException("Email or password is incorrect.");

        if (result == PasswordVerificationResult.SuccessRehashNeeded)
        {
            user.PasswordHash = hasher.HashPassword(user, request.Password);
            await db.SaveChangesAsync(ct);
        }

        return BuildResponse(user);
    }

    public async Task<UserDto> GetCurrentAsync(int userId, CancellationToken ct)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw new NotFoundException("User not found.");

        return ToDto(user);
    }

    private AuthResponse BuildResponse(User user)
    {
        var (token, expiresAt) = tokens.CreateToken(user);
        return new AuthResponse { Token = token, ExpiresAt = expiresAt, User = ToDto(user) };
    }

    internal static UserDto ToDto(User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        FullName = user.FullName,
        Role = user.Role.ToString(),
        CreatedAt = user.CreatedAt
    };
}

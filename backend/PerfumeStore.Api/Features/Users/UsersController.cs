using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;
using PerfumeStore.Api.Features.Auth;

namespace PerfumeStore.Api.Features.Users;

[ApiController]
[Route("api/users")]
[Authorize(Roles = nameof(UserRole.Admin))]
public class UsersController(AppDbContext db, ICurrentUser currentUser) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<UserListItemDto>>> GetAll(CancellationToken ct)
    {
        var users = await db.Users
            .AsNoTracking()
            .OrderByDescending(u => u.CreatedAt)
            .Select(u => new UserListItemDto
            {
                Id = u.Id,
                Email = u.Email,
                FullName = u.FullName,
                Role = u.Role.ToString(),
                CreatedAt = u.CreatedAt,
                OrderCount = u.Orders.Count,
                TotalSpent = u.Orders
                    .Where(o =>
                        o.Status == OrderStatus.Paid ||
                        o.Status == OrderStatus.Shipped ||
                        o.Status == OrderStatus.Delivered)
                    .Sum(o => (decimal?)o.Total) ?? 0m
            })
            .ToListAsync(ct);

        return Ok(users);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UserDto>> GetById(int id, CancellationToken ct)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new NotFoundException($"User {id} was not found.");

        return Ok(AuthService.ToDto(user));
    }

    [HttpPut("{id:int}/role")]
    public async Task<ActionResult<UserDto>> UpdateRole(
        int id, UpdateRoleRequest request, CancellationToken ct)
    {
        if (!Enum.TryParse<UserRole>(request.Role, ignoreCase: true, out var role))
            throw new DomainValidationException("role", "Role must be 'Admin' or 'Customer'.");

        var user = await db.Users.FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new NotFoundException($"User {id} was not found.");

        if (user.Id == currentUser.Id && role != UserRole.Admin)
            throw new DomainValidationException("role", "You cannot remove your own admin role.");

        user.Role = role;
        await db.SaveChangesAsync(ct);

        return Ok(AuthService.ToDto(user));
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var user = await db.Users
            .Include(u => u.Orders)
            .FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new NotFoundException($"User {id} was not found.");

        if (user.Id == currentUser.Id)
            throw new DomainValidationException("You cannot delete your own account.");

        if (user.Orders.Count > 0)
        {
            throw new ConflictException(
                $"{user.FullName} has {user.Orders.Count} order(s) and cannot be deleted. " +
                "Change their role to Customer instead.");
        }

        db.Users.Remove(user);
        await db.SaveChangesAsync(ct);

        return NoContent();
    }
}

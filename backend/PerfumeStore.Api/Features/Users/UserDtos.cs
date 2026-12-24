using System.ComponentModel.DataAnnotations;
using PerfumeStore.Api.Features.Auth;

namespace PerfumeStore.Api.Features.Users;

public class UpdateRoleRequest
{
    [Required(ErrorMessage = "Role is required.")]
    public string Role { get; set; } = null!;
}

public class UserListItemDto : UserDto
{
    public int OrderCount { get; init; }
    public decimal TotalSpent { get; init; }
}

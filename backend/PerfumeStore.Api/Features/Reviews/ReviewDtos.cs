using System.ComponentModel.DataAnnotations;

namespace PerfumeStore.Api.Features.Reviews;

public class ReviewDto
{
    public int Id { get; init; }
    public int PerfumeId { get; init; }
    public int UserId { get; init; }
    public string UserName { get; init; } = null!;
    public int Rating { get; init; }
    public string? Comment { get; init; }
    public DateTime CreatedAt { get; init; }
}

public class ReviewRequest
{
    [Range(1, 5, ErrorMessage = "Rating must be between 1 and 5 stars.")]
    public int Rating { get; set; }

    [StringLength(1000, ErrorMessage = "Comment cannot exceed 1000 characters.")]
    public string? Comment { get; set; }
}

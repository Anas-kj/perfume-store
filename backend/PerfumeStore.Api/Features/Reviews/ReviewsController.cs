using System.Linq.Expressions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PerfumeStore.Api.Common.Auth;
using PerfumeStore.Api.Common.Errors;
using PerfumeStore.Api.Data;
using PerfumeStore.Api.Domain;

namespace PerfumeStore.Api.Features.Reviews;

[ApiController]
[Route("api")]
public class ReviewsController(AppDbContext db, ICurrentUser currentUser) : ControllerBase
{
    [HttpGet("perfumes/{perfumeId:int}/reviews")]
    [AllowAnonymous]
    public async Task<ActionResult<IEnumerable<ReviewDto>>> GetForPerfume(
        int perfumeId, CancellationToken ct)
    {
        if (!await db.Perfumes.AnyAsync(p => p.Id == perfumeId, ct))
            throw new NotFoundException($"Perfume {perfumeId} was not found.");

        return Ok(await db.Reviews.AsNoTracking()
            .Where(r => r.PerfumeId == perfumeId)
            .OrderByDescending(r => r.CreatedAt)
            .Select(Projection)
            .ToListAsync(ct));
    }

    [HttpPost("perfumes/{perfumeId:int}/reviews")]
    [Authorize]
    public async Task<ActionResult<ReviewDto>> Create(
        int perfumeId, ReviewRequest request, CancellationToken ct)
    {
        var userId = currentUser.RequireId();

        if (!await db.Perfumes.AnyAsync(p => p.Id == perfumeId && p.IsActive, ct))
            throw new NotFoundException($"Perfume {perfumeId} was not found.");

        if (await db.Reviews.AnyAsync(r => r.PerfumeId == perfumeId && r.UserId == userId, ct))
        {
            throw new ConflictException("rating", "You have already reviewed this perfume.");
        }

        var review = new Review
        {
            PerfumeId = perfumeId,
            UserId = userId,
            Rating = request.Rating,
            Comment = string.IsNullOrWhiteSpace(request.Comment)
                ? null
                : request.Comment.Trim()
        };

        db.Reviews.Add(review);
        await db.SaveChangesAsync(ct);

        var created = await db.Reviews.AsNoTracking()
            .Where(r => r.Id == review.Id).Select(Projection).FirstAsync(ct);

        return CreatedAtAction(nameof(GetForPerfume), new { perfumeId }, created);
    }

    [HttpDelete("reviews/{id:int}")]
    [Authorize]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        var review = await db.Reviews.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new NotFoundException($"Review {id} was not found.");

        if (review.UserId != currentUser.RequireId() && !currentUser.IsAdmin)
            throw new ForbiddenException("You can only delete your own reviews.");

        db.Reviews.Remove(review);
        await db.SaveChangesAsync(ct);
        return NoContent();
    }

    private static readonly Expression<Func<Review, ReviewDto>> Projection = r => new ReviewDto
    {
        Id = r.Id,
        PerfumeId = r.PerfumeId,
        UserId = r.UserId,
        UserName = r.User.FullName,
        Rating = r.Rating,
        Comment = r.Comment,
        CreatedAt = r.CreatedAt
    };
}

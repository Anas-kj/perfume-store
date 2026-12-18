namespace PerfumeStore.Api.Domain;

public class Brand
{
    public int Id { get; set; }
    public string Name { get; set; } = null!;
    public string Slug { get; set; } = null!;
    public string? Country { get; set; }
    public string? LogoUrl { get; set; }
    public string? Description { get; set; }

    public ICollection<Perfume> Perfumes { get; set; } = new List<Perfume>();
}

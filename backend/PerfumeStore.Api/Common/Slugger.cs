using System.Globalization;
using System.Text;
using System.Text.RegularExpressions;

namespace PerfumeStore.Api.Common;

public static partial class Slugger
{
    /// <summary>Turns "Oud Al Layl 50ml" into "oud-al-layl-50ml".</summary>
    public static string Slugify(string input)
    {
        var normalized = input.Trim().ToLowerInvariant().Normalize(NormalizationForm.FormD);
        var sb = new StringBuilder(normalized.Length);

        foreach (var ch in normalized)
        {
            if (CharUnicodeInfo.GetUnicodeCategory(ch) != UnicodeCategory.NonSpacingMark)
                sb.Append(ch);
        }

        var slug = NonSlugChars().Replace(sb.ToString(), "-");
        return DuplicateDashes().Replace(slug, "-").Trim('-');
    }

    [GeneratedRegex("[^a-z0-9]+")]
    private static partial Regex NonSlugChars();

    [GeneratedRegex("-{2,}")]
    private static partial Regex DuplicateDashes();
}

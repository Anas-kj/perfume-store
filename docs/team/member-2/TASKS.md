# Member 2 — Catalog & Reviews

**Primary rubric target:** Part 1 — Core Feature Implementation (**20 marks**)
+ CRUD API Coverage (**10 marks**)
**Secondary:** shares Validation & Error Handling (10 marks)

You own the largest share of the marks. "Full CRUD on the main entities, RESTful and
consistent" is graded directly against your endpoints, and the storefront is what the
audience sees first in the demo.

---

## Files you own

```
backend/PerfumeStore.Api/Features/
├── Catalog/
│   ├── CatalogDtos.cs
│   ├── BrandsController.cs
│   ├── CategoriesController.cs
│   └── PerfumesController.cs
└── Reviews/
    └── ReviewsController.cs

frontend/src/features/catalog/
├── api.ts                   # axios calls for brands, categories, perfumes, reviews
├── HomePage.tsx
├── CatalogPage.tsx
├── PerfumeDetailPage.tsx
├── components/              # PerfumeCard, FilterSidebar, ReviewList, ReviewForm, StarRating
└── admin/                   # BrandsAdmin, CategoriesAdmin, PerfumesAdmin
```

---

## Tasks

### Phase 1 — Catalog API ✅ complete

- [x] `GET/POST/PUT/DELETE /api/brands` — writes Admin-only; delete refuses with **409**
      while perfumes still reference the brand
- [x] `GET/POST/PUT/DELETE /api/categories` — same pattern
- [x] `GET /api/perfumes` — search (`q` across name/brand/category), filter by
      `brandId`/`categoryId`/price range/`concentration`, sort
      (`newest|price_asc|price_desc|rating|name`), paginated via `PagedResult<T>`
- [x] `GET /api/perfumes/{slug}` and `GET /api/perfumes/by-id/{id}`
- [x] `POST/PUT /api/perfumes` — Admin only, validates brand and category exist
- [x] `DELETE /api/perfumes/{id}` — **soft delete** (`IsActive = false`), also clears the
      perfume from every cart
- [x] Automatic slug generation with a numeric suffix on collision
- [x] `IncludeInactive` honoured for admins only, ignored for everyone else

### Phase 1 — Reviews API ✅ complete

- [x] `GET /api/perfumes/{id}/reviews` — public
- [x] `POST /api/perfumes/{id}/reviews` — `[Authorize]`, **409** on a second review by the
      same user, rating constrained to 1–5
- [x] `DELETE /api/reviews/{id}` — owner or Admin only

### Phase 3 — Storefront UI

- [ ] `HomePage` — hero, featured perfumes, category tiles, brand strip
- [ ] `CatalogPage` — responsive grid + `FilterSidebar` (brand, category, price, concentration,
      sort), pagination, empty state, loading skeletons
- [ ] Filters reflected in the URL query string, so a filtered view can be shared and
      the back button behaves
- [ ] `PerfumeDetailPage` — gallery, notes, price, stock badge, add-to-cart
      (calls M3's endpoint), average rating
- [ ] Debounce the search input (~300 ms) so typing doesn't fire a request per keystroke

### Phase 4 — Reviews UI & Admin

- [ ] `ReviewList` with `StarRating`
- [ ] `ReviewForm` — hidden when the user has already reviewed; shows the 409 message inline
      if they somehow submit twice
- [ ] Admin → Perfumes: table, create/edit dialog (brand + category selects, price, volume,
      concentration, stock, image URL), soft-delete with confirmation
- [ ] Admin → Brands and Categories: table + create/edit dialog; surface the 409 as a clear
      message naming how many perfumes block the delete

### Phase 5 — Submission

- [ ] **Replace the placeholder images.** The seeder uses
      `https://picsum.photos/seed/<slug>/600/800`, which returns unrelated stock photos.
      Swap in real perfume photography before the presentation — this is the single most
      visible polish item in the demo and feeds the Visual Aids marks.

---

## Demo script (Part 2)

This is the CRUD workflow the brief asks for explicitly — show all four operations.

1. **Read:** open the catalogue. Filter by Oud, set a price range, sort by price. Point out
   that the result count and pagination update from the API, not client-side.
2. **Read:** open a perfume's detail page. Show brand, notes, stock, reviews.
3. Log in as admin → Admin → Perfumes.
4. **Create:** add a new perfume. Show it appear in the storefront immediately.
5. **Update:** change its price. Refresh the detail page, show the new price.
6. **Validation:** submit the form with a blank name and a price of 0 → both fields show
   inline errors. Then set concentration to something invalid via Swagger → the **backend**
   rejects it independently. Both layers, one minute.
7. **Delete:** soft-delete the perfume → it disappears from the storefront. **Then explain
   why it is a soft delete:** past orders reference it, and a hard delete would corrupt
   order history.
8. **409 path:** try to delete a brand that still has perfumes → show the error naming the
   count.

**Be ready to answer:** Why are slugs unique but names not? *(two houses may sell a
"Rose Oud"; the slug gets a numeric suffix)* Where does filtering happen? *(in SQL — the
`IQueryable` is composed then paginated, so the database does the work, not the browser)*

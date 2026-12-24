# Member 2 — Home page, catalogue and reviews

You built what visitors see first and what the admin sells. This matches **Core Feature
Implementation (20 marks)** and **CRUD API Coverage (10 marks)**, and part of Validation & Error
Handling (10 marks, shared).

## Your pages

| Page | Address | File in `frontend/src/` | API it uses |
|---|---|---|---|
| Home | `/` | `features/landing/LandingPage.tsx` | `GET /brands`, `/categories`, `/perfumes`, `/perfumes/{id}/reviews` |
| Catalogue | `/perfumes` | `features/catalog/CatalogPage.tsx` | `GET /perfumes` with filters |
| Perfume details | `/perfumes/:slug` | `features/catalog/PerfumeDetailPage.tsx` | `GET /perfumes/{slug}` |
| Reviews | on the details page | `features/catalog/ReviewSection.tsx` | `GET`, `POST /perfumes/{id}/reviews`, `DELETE /reviews/{id}` |
| Admin perfumes | `/admin/perfumes` | `features/catalog/admin/PerfumesAdmin.tsx` | `POST`, `PUT`, `DELETE /perfumes` |
| Admin brands | `/admin/brands` | `features/catalog/admin/BrandsAdmin.tsx` | `POST`, `PUT`, `DELETE /brands` |
| Admin categories | `/admin/categories` | `features/catalog/admin/CategoriesAdmin.tsx` | `POST`, `PUT`, `DELETE /categories` |

The home page is made of eight sections, one file each in `features/landing/`: `Hero`,
`BrandStrip`, `BestSellers`, `Collections`, `Spotlight`, `PromoBanners`, `Reviews`, `Values`.

## What to read, in this order

**Backend** (`backend/PerfumeStore.Api/`)

1. `Features/Catalog/BrandsController.cs` — the simplest full CRUD. Start here.
2. `Features/Catalog/CatalogDtos.cs` — what the API accepts and returns, with validation rules.
3. `Features/Catalog/PerfumesController.cs` — `Search` (filters, sorting, pages), then `Delete`
   (soft delete) and `UniqueSlugAsync`.
4. `Common/Paging/QueryableExtensions.cs` — how a page of results is cut.
5. `Features/Reviews/ReviewsController.cs` — one review per customer.

**Frontend** (`frontend/src/`)

1. `features/catalog/api.ts` — all requests of your part.
2. `features/catalog/CatalogPage.tsx` and `FilterSidebar.tsx` — filters kept in the address bar.
3. `features/catalog/ProductCard.tsx` — the card used on the home page and catalogue.
4. `features/catalog/admin/schemas.ts` — form rules checked in the browser.
5. `features/catalog/admin/PerfumeForm.tsx` — one form for create and edit.

## How filtering works

1. Choosing "Incense" changes the address to `/perfumes?category=incense`.
2. The page reads the address and asks the API for that category.
3. `PerfumesController.Search` adds one condition per filter, then sorting, then the page.
4. EF Core turns it into **one SQL query for the results and one for the total**. The database
   does the work, not the browser.
5. The search and price boxes wait 300 ms after typing, so each key does not send a request.

## Slides to make

1. **Problem, objectives, users** — from [ARCHITECTURE.md](../ARCHITECTURE.md).
2. **Storefront** — screenshots of the home page, catalogue and details page.
3. **CRUD table** — Create, Read, Update, Delete with the matching `POST`, `GET`, `PUT`,
   `DELETE` addresses.
4. **Filtering** — the five steps above.
5. **Soft delete** — why a removed perfume stays in the database.

## Demo script

1. **Read:** open the catalogue, choose Incense, set a maximum price and sort by price. Show that
   the address changes, then reload to show the filters stay.
2. Open a perfume and show its details, stock and reviews.
3. As Layla, write a review on a perfume she has not reviewed. The form disappears: one review per
   customer.
4. Log in as admin and open **Perfumes**.
5. **Validation:** click **Add perfume** and save the empty form. Errors appear under the fields.
6. **Create:** fill it in, save, and show it in the store.
7. **Update:** change its price and show the new price.
8. **Delete:** remove it. It leaves the store and shows as "Hidden" for the admin.
9. Try to delete the brand Creed. It is refused, and the message says how many perfumes use it.

## Questions you may get

- **Why a soft delete?** Past orders point to the perfume. Deleting it would damage order history.
- **What is a slug?** The readable part of the address, such as `aventus`. It is unique, so a
  second "Aventus" becomes `aventus-2`.
- **Where does filtering happen?** In the database.
- **Is the browser check enough?** No. Someone can call the API directly, so the API repeats every
  check. In Swagger, try a concentration of "Soup".
- **Can a customer see hidden perfumes with `includeInactive=true`?** No in lists: the API ignores
  it unless the user is an admin. The direct link still opens and says "No longer available", so
  links from past orders keep working.
- **Is one review per customer safe if two requests arrive together?** Yes, a unique index in the
  database blocks the second.
- **What would you improve?** Image upload, and limiting reviews to people who bought the perfume.

## Your tests

`Api/CatalogAndReviewsTests.cs` (8) and `e2e/member-2-catalog.spec.ts` (5).

```bash
cd backend && dotnet test PerfumeStore.slnx --filter CatalogAndReviewsTests
cd frontend && npx playwright test member-2 --headed
```

# Architecture

## Why the project exists

Independent perfume shops often sell through social media messages and spreadsheets. Customers
cannot see what is in stock or follow an order, and owners cannot see what sells or what is
running out. The store gives customers a real catalogue and order history, and gives the owner
a dashboard.

**Objectives**

1. Customers find a perfume by brand, collection and price, and buy it without leaving the site.
2. Administrators create, edit and remove products, and move orders through delivery.
3. The dashboard shows revenue, order status, best sellers and low stock.
4. Only administrators can reach management features, on the website and in the API.

**Users:** customers, and store administrators.

## How a request travels

```
React page
  → feature api.ts           React Query hook
    → lib/api.ts             axios: adds the login token
      → controller           checks login, role and input
        → service / EF Core  applies business rules
          → database
```

Errors come back the same way in one format, and appear under the matching form field.

## Vertical slices

Code is grouped by feature, not by technical layer. `Features/Orders/` has everything about
orders on the server, and `features/orders/` has everything about orders on the website. Each
member owned whole features, could work without blocking the others, and can explain a complete
story from the button to the database.

What every feature needs lives in shared folders:

| Folder | Contents |
|---|---|
| `Domain/` | Entities and enums |
| `Data/` | `AppDbContext`, table configurations, migrations, `DbSeeder`, `StockTransaction` |
| `Common/Auth/` | Token creation and reading the current user |
| `Common/Errors/` | Exceptions and the middleware that turns them into responses |
| `Common/Paging/` | Page-by-page results |
| `Common/Startup/` | Setup for the database, login, API and Swagger, called by `Program.cs` |

## Database

```
User ──1:*── Order ──1:*── OrderItem ──*:1── Perfume ──*:1── Brand
 │                                              │   │
 ├──1:*── Review ───────────────────────────────┘   └──*:1── Category
 ├──1:*── WishlistItem ──*:1── Perfume
 └──1:*── CartItem ──────*:1── Perfume
```

| Entity | Main fields |
|---|---|
| `User` | Email, PasswordHash, FullName, Role |
| `Brand` | Name, Slug, Country, LogoUrl, Description |
| `Category` | Name, Slug, Description |
| `Perfume` | Name, Slug, Brand, Category, Price, VolumeMl, Concentration, StockQty, ImageUrl, IsActive |
| `Review` | User, Perfume, Rating, Comment |
| `CartItem` | User, Perfume, Quantity |
| `WishlistItem` | User, Perfume |
| `Order` | User, OrderNumber, Status, Subtotal, ShippingFee, Total, ShippingAddress, PlacedAt |
| `OrderItem` | Order, Perfume, UnitPrice, Quantity |

Rules the database itself enforces:

- `User.Email`, every slug and `Order.OrderNumber` are unique.
- A customer has at most one review, one cart line and one wishlist entry per perfume.
- Stock cannot be negative, ratings are 1 to 5, quantities are above 0.
- A brand or category cannot be deleted while perfumes use it.

## API

All addresses start with `/api`.

| Area | Endpoints | Access |
|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/login` | everyone |
| | `GET /auth/me` | logged in |
| Users | `GET /users`, `GET /users/{id}`, `PUT /users/{id}/role`, `DELETE /users/{id}` | admin |
| Brands, categories | `GET` list and by id | everyone |
| | `POST`, `PUT`, `DELETE` | admin |
| Perfumes | `GET /perfumes`, `GET /perfumes/{slug}`, `GET /perfumes/by-id/{id}` | everyone |
| | `POST`, `PUT`, `DELETE` | admin |
| Reviews | `GET /perfumes/{id}/reviews` | everyone |
| | `POST /perfumes/{id}/reviews` | logged in |
| | `DELETE /reviews/{id}` | author or admin |
| Cart | `GET /cart`, `DELETE /cart`, `POST /cart/items`, `PUT` and `DELETE /cart/items/{id}`, `POST /cart/from-wishlist/{perfumeId}` | logged in, own cart |
| Wishlist | `GET /wishlist`, `POST /wishlist`, `DELETE /wishlist/{perfumeId}` | logged in, own list |
| Orders | `POST /orders`, `GET /orders` | logged in |
| | `GET /orders/{id}` | owner or admin |
| | `GET /orders/all`, `PUT /orders/{id}/status` | admin |
| Dashboard | `GET /dashboard/customer` | logged in |
| | `GET /dashboard/admin` | admin |

`GET /perfumes` accepts `q`, `brandId`, `categoryId`, `minPrice`, `maxPrice`, `concentration`,
`sort` (`newest`, `price_asc`, `price_desc`, `rating`, `name`), `page` and `pageSize`.
`includeInactive` works for admins and is ignored for everyone else.

### Errors

Every failure uses the standard `application/problem+json` format:

```json
{
  "status": 409,
  "title": "Conflict",
  "detail": "That email is already registered.",
  "errors": { "email": ["That email is already registered."] }
}
```

| Status | Meaning | Raised by |
|---|---|---|
| 400 | Invalid input or a broken business rule | DTO attributes, `DomainValidationException` |
| 401 | Not logged in, or the token is invalid | ASP.NET Core authentication |
| 403 | Logged in but not allowed | `[Authorize(Roles = "Admin")]`, `ForbiddenException` |
| 404 | Does not exist | `NotFoundException` |
| 409 | Clashes with existing data | `ConflictException` |
| 500 | Unexpected. Details go to the log, never to the user | `ExceptionMiddleware` |

## Design decisions

The code has no comments, so the reasons behind less obvious choices are here.

### Backend

- **Two databases.** SQL Server has no native macOS version, so development uses SQLite. Each
  provider needs its own migrations, which is why `SqliteAppDbContext` and
  `SqlServerAppDbContext` exist. The rest of the code only uses `AppDbContext`.
- **Decimals on SQLite.** SQLite has no decimal type and would store prices as text, sorting 9
  after 100. `AppDbContext` stores them as numbers there. SQL Server keeps real decimals.
- **One checkout at a time.** `BeginStockTransactionAsync` lets only one stock operation run at
  once. Otherwise two customers could buy the last bottle, or SQL Server could stop one of them
  with a deadlock. SQLite already queues writers; on SQL Server the code takes a named lock.
- **Price snapshot.** `OrderItem.UnitPrice` keeps the price paid, so changing a product's price
  never changes old orders.
- **Soft delete.** Removing a perfume sets `IsActive` to false, because old orders point to it.
  It also leaves every cart.
- **Same login error every time.** An unknown email and a wrong password give the same message,
  so nobody can use the form to discover who has an account.
- **Queries are projections.** Controllers use `Expression` fields such as `Projection` so
  EF Core can turn them into SQL and read only the needed columns.
- **Pinned packages.** `Microsoft.Bcl.Cryptography`, `Microsoft.OpenApi` and
  `System.Security.Cryptography.Pkcs` are listed in the project file although no code uses them
  all directly. They replace older versions with known security problems. Keep them.
- **Sample stock.** `DbSeeder` does not subtract its sample orders from stock. The stock figures
  are already today's numbers.

### Frontend

- **The API is the real protection.** `ProtectedRoute` and `AdminRoute` only hide pages. The API
  checks the login and role on every request.
- **Role changes need a new login.** The role is inside the token, so a promoted user sees the
  admin area after logging in again.
- **Filters are in the address bar.** A filtered catalogue can be shared, reloaded and undone
  with the Back button.
- **Delivery fee in two places.** `lib/shipping.ts` shows the fee before checkout and
  `OrderService` charges it. Change both together. The same goes for `orders/status.ts` and the
  status rules in `OrderService`.
- **Logging out.** `SectionLayout` wraps `logout` in `startTransition` so the move to the home
  page happens first. Without it, the route guard would send the user to the login page.
- **Clearing the cache.** `AuthProvider` empties the React Query cache on login and logout, so
  the next user never sees someone else's cart.
- **Dates.** SQLite drops the time zone, so `formatDate` treats dates without one as UTC.
- **Product photos.** `ProductVisual` blends white photo backgrounds into the page and draws a
  bottle if a photo is missing.
- **Home page slides.** The slides in `Hero.tsx` name perfumes from the sample data. Update them
  if those perfumes are renamed.

## Changing the database

Change the entity, then create a migration for **both** providers:

```bash
cd backend
dotnet tool restore
dotnet ef migrations add <Name> --project PerfumeStore.Api --context SqliteAppDbContext --output-dir Data/Migrations/Sqlite
dotnet ef migrations add <Name> --project PerfumeStore.Api --context SqlServerAppDbContext --output-dir Data/Migrations/SqlServer
```

The API applies migrations when it starts. Files in `Migrations/` are generated, so do not edit
them by hand.

## Limits and future work

- No real payment: checkout records the order, and an admin marks it as paid.
- No emails, so no order confirmation or password reset.
- The login token is kept in browser storage for 2 hours. A production site would use a secure
  cookie and refresh tokens.
- Product images are links or files in `frontend/public/products`. There is no upload.
- English only, and not deployed online.

# Perfume Store

A full-stack perfume e-commerce application built for the group project coursework.
Customers browse a filterable catalogue, review products, build a cart and wishlist, and
place orders. Administrators manage the catalogue, fulfil orders, and monitor revenue and
stock from a chart-driven dashboard.

**Stack:** ASP.NET Core Web API (net10.0) · Entity Framework Core 10 · SQLite / SQL Server ·
React + Vite + TypeScript · Tailwind CSS · TanStack Query · Recharts · JWT auth

- Design document: [`docs/superpowers/specs/2026-12-18-perfume-store-design.md`](docs/superpowers/specs/2026-12-18-perfume-store-design.md)
- Task distribution: [`docs/team/TASK-DISTRIBUTION.md`](docs/team/TASK-DISTRIBUTION.md)

> **Note:** this project targets **ASP.NET Core**, not .NET Framework. .NET Framework is
> Windows-only; ASP.NET Core is what the brief requires and what runs on macOS and Linux.

---

## Status

| Area | State |
|---|---|
| Database schema (EF Core, 9 entities) | ✅ Complete |
| Seed data (catalogue + 6 months of orders) | ✅ Complete |
| Auth & Users API (JWT, roles) | ✅ Complete |
| Catalog & Reviews API | ✅ Complete |
| Cart, Wishlist, Orders API | ✅ Complete |
| Dashboard API | ✅ Complete |
| React frontend (store, account, admin) | ✅ Complete, wired to the API |
| Unit tests (`OrderService`) | ✅ Complete |

---

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| .NET SDK | 10.0+ | `dotnet --list-sdks` |
| Node.js | 20+ | `node -v` |

**No database server to install.** Local development runs on SQLite, which ships with the
EF Core provider — there is nothing to start and nothing to configure.

---

## Database providers

The brief requires **SQL Server**, but SQL Server has no native macOS build — Microsoft ships
it only as a Linux container or a Windows install. So the project supports both providers and
picks one from configuration:

| Provider | Used for | Needs |
|---|---|---|
| **Sqlite** (default) | Day-to-day development on any machine | nothing |
| **SqlServer** | Final build, submission and the Part 2 demo | SQL Server Express (Windows) or Azure SQL |

The C# model is identical for both. Each provider has its own migration set under
`Data/Migrations/<Provider>/`, because EF Core cannot keep two providers' migrations under a
single context.

Switch providers in `appsettings.json`:

```jsonc
"Database": { "Provider": "Sqlite" }      // or "SqlServer"
```

> **One caveat, already handled:** SQLite has no decimal type, and EF Core would otherwise
> store prices as TEXT — making `ORDER BY Price` sort lexicographically, so 9.00 would land
> after 100.00. `AppDbContext` maps decimals to REAL on SQLite only, keeping comparisons
> numeric. Money stays `decimal` in C#; only the storage type changes.

### Before submission

Switch `Database:Provider` to `SqlServer`, point the `SqlServer` connection string at a real
instance, and run the demo against it at least once. The SQL Server migration set is already
generated and committed — nothing needs regenerating.

---

## Running the backend

### 1. Set your own JWT signing key

Optional on your own machine: `appsettings.Development.json` holds a shared placeholder, so a
fresh clone runs straight away. To use a private key instead, stored outside the repository:

```bash
cd backend/PerfumeStore.Api
dotnet user-secrets set "Jwt:Key" "$(openssl rand -base64 48)"
```

Outside development there is no placeholder. Set the `Jwt__Key` environment variable, or the
application refuses to start.

### 2. Run the API

```bash
cd backend
dotnet run --project PerfumeStore.Api
```

On startup it creates `perfumestore.db`, applies migrations, and seeds the database. Then open
the **Swagger UI** at the `/swagger` path on the port printed in the console.

To reset to a clean database, delete `backend/PerfumeStore.Api/perfumestore.db` and run again.

### Seeded accounts

| Role | Email | Password |
|---|---|---|
| Admin | `admin@perfumestore.local` | `Admin123!` |
| Customer | `layla@example.com` | `Customer123!` |
| Customer | `omar@example.com` | `Customer123!` |

### Using a protected endpoint in Swagger

1. `POST /api/auth/login` with one of the accounts above.
2. Copy the `token` from the response.
3. Click **Authorize**, paste the token, confirm.
4. Admin-only endpoints now work with the admin account and return **403** with a customer
   account.

---

## Running the frontend

```bash
cd frontend
npm install
npm run dev
```

Start the API first, then open <http://localhost:5173>. The frontend calls
`http://localhost:5282/api`; set `VITE_API_URL` to point it somewhere else.

| Area | Pages |
|---|---|
| Store | `/`, `/perfumes` (search, filters, sorting), `/perfumes/:slug` (details, reviews) |
| Customer | `/login`, `/cart`, `/checkout`, `/account`, `/account/orders`, `/account/wishlist` |
| Admin | `/admin`, `/admin/orders`, `/admin/perfumes`, `/admin/brands`, `/admin/categories`, `/admin/users` |

Product photos go in `frontend/public/products/`. Set a perfume's image link to
`/products/<file>` in the admin area; perfumes without an image show a simple drawn bottle.
Brand logos work the same way from `frontend/public/brands/`.

The Kilian, Parfums de Marly and Byredo bottles are our own illustrations. The Amouage and
Creed photos and all logos belong to their brands: fine for coursework, but replace them or get
permission before any real use. The footer contact details are made up.

> **Sample catalogue changed on 24 December** to the five brands above, 26 perfumes. Delete
> `backend/PerfumeStore.Api/perfumestore.db` once to pick it up.

## Running the tests

```bash
cd backend
dotnet test PerfumeStore.slnx
```

---

## Database

Nine entities with EF Core code-first migrations.

```
User ──1:*── Order ──1:*── OrderItem ──*:1── Perfume ──*:1── Brand
 │                                              │   │
 ├──1:*── Review ────────────────────────────────┘   └──*:1── Category
 ├──1:*── WishlistItem ───────────────────────────┐
 └──1:*── CartItem ───────────────────────────────┘
```

Enforced at the database level:

- Unique: `User.Email`, `Brand.Slug`, `Category.Slug`, `Perfume.Slug`, `Order.OrderNumber`
- Unique composite `(UserId, PerfumeId)` on `CartItem`, `WishlistItem`, `Review`
  — a customer may review each perfume once
- Check constraints: `StockQty >= 0`, `Rating BETWEEN 1 AND 5`, quantities `> 0`
- `Brand` and `Category` deletes are **restricted** while perfumes reference them
- `Perfume` delete is **soft** (`IsActive = false`), so historical `OrderItem` rows stay valid
- `OrderItem.UnitPrice` is a price snapshot taken at checkout

### Migration commands

A model change needs **both** migration sets regenerated, or the two providers drift apart:

```bash
cd backend

dotnet dotnet-ef migrations add <Name> --project PerfumeStore.Api \
  --context SqliteAppDbContext    --output-dir Data/Migrations/Sqlite

dotnet dotnet-ef migrations add <Name> --project PerfumeStore.Api \
  --context SqlServerAppDbContext --output-dir Data/Migrations/SqlServer
```

Preview the SQL without a database:

```bash
dotnet dotnet-ef migrations script --project PerfumeStore.Api --context SqlServerAppDbContext
```

---

## API overview

All routes are prefixed `/api`. 🔒 = authenticated, 👑 = Admin only.

| Area | Endpoints |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, 🔒 `GET /auth/me` |
| Users | 👑 `GET /users`, `GET /users/{id}`, `PUT /users/{id}/role`, `DELETE /users/{id}` |
| Brands | `GET /brands`, `GET /brands/{id}` · 👑 `POST`, `PUT`, `DELETE` |
| Categories | `GET /categories`, `GET /categories/{id}` · 👑 `POST`, `PUT`, `DELETE` |
| Perfumes | `GET /perfumes`, `GET /perfumes/{slug}` · 👑 `POST`, `PUT`, `DELETE` |
| Reviews | `GET /perfumes/{id}/reviews` · 🔒 `POST` · 🔒 `DELETE /reviews/{id}` |
| Cart | 🔒 `GET /cart`, `DELETE /cart`, `POST /cart/items`, `PUT /cart/items/{id}`, `DELETE /cart/items/{id}`, `POST /cart/from-wishlist/{perfumeId}` |
| Wishlist | 🔒 `GET /wishlist`, `POST /wishlist`, `DELETE /wishlist/{perfumeId}` |
| Orders | 🔒 `POST /orders`, `GET /orders`, `GET /orders/{id}` · 👑 `GET /orders/all`, `PUT /orders/{id}/status` |
| Dashboard | 🔒 `GET /dashboard/customer` · 👑 `GET /dashboard/admin` |

`GET /perfumes` accepts `q`, `brandId`, `categoryId`, `minPrice`, `maxPrice`,
`concentration`, `sort`, `page`, `pageSize`.

---

## Error format

Every failure returns RFC 7807 `application/problem+json`. Validation failures — from
DataAnnotations or from domain rules — use the same field-keyed shape, so the frontend has
one format to parse:

```json
{
  "status": 409,
  "title": "Conflict",
  "detail": "That email is already registered.",
  "errors": { "email": ["That email is already registered."] }
}
```

Unhandled exceptions are logged in full server-side and returned as a generic 500 — internals
are never sent to the client.

---

## Team

Work is split into three vertical feature slices. Each member owns a feature end-to-end —
entity, API, and UI — and presents it in Part 2. Ownership is recorded in
[`.github/CODEOWNERS`](.github/CODEOWNERS).

| Member | Slice |
|---|---|
| 1 | Authentication, Users & Foundations |
| 2 | Catalog & Reviews |
| 3 | Cart, Orders & Dashboards |

# Perfume Store

A full-stack perfume e-commerce application built for the group project coursework.
Customers browse a filterable catalogue, review products, build a cart and wishlist, and
place orders. Administrators manage the catalogue, fulfil orders, and monitor revenue and
stock from a chart-driven dashboard.

**Stack:** ASP.NET Core Web API (net10.0) · Entity Framework Core 10 · SQL Server 2022 ·
React + Vite + TypeScript · Tailwind CSS · shadcn/ui · JWT auth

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
| React frontend | ⏳ Not started |
| Unit tests | ⏳ Not started |

---

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| .NET SDK | 10.0+ | `dotnet --list-sdks` |
| Node.js | 20+ | `node -v` |
| Docker | running engine | `docker info` |

> **macOS note:** installing the `docker` CLI alone is not enough — you need a running
> engine. Install [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or
> Colima / OrbStack) and make sure `docker info` succeeds before starting the database.

---

## Running the backend

### 1. Start SQL Server

```bash
docker compose up -d
```

Wait until the container reports healthy:

```bash
docker compose ps
```

### 2. Set the JWT signing key

`appsettings.json` ships with an obvious development placeholder. Replace it locally:

```bash
cd backend/PerfumeStore.Api
dotnet user-secrets init
dotnet user-secrets set "Jwt:Key" "$(openssl rand -base64 48)"
```

The application refuses to start if `Jwt:Key` is missing or shorter than 32 characters.

### 3. Run the API

```bash
cd backend
dotnet run --project PerfumeStore.Api
```

On startup it applies migrations and seeds the database automatically. Then open:

- **Swagger UI** — <http://localhost:5xxx/swagger> (the port is printed in the console)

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

Not yet scaffolded — this is Member 1's Phase 2 task. See
[`docs/team/member-1/TASKS.md`](docs/team/member-1/TASKS.md).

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

```bash
cd backend
dotnet dotnet-ef migrations add <Name> --project PerfumeStore.Api --output-dir Data/Migrations
dotnet dotnet-ef database update --project PerfumeStore.Api
dotnet dotnet-ef migrations script --project PerfumeStore.Api   # preview the SQL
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
| Cart | 🔒 `GET /cart`, `POST /cart/items`, `PUT /cart/items/{id}`, `DELETE /cart/items/{id}` |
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

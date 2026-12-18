# Perfume Store — Design Document

**Date:** 2026-12-18
**Course deliverable:** Group Project, Part 1 (70 marks) + Part 2 Presentation (30 marks)
**Team size:** 3

---

## 1. Overview

A full-stack e-commerce web application for a luxury Arabic/oud perfume retailer. Customers
browse a filterable catalogue, review products, maintain a cart and wishlist, place orders, and
track their spending on a personal dashboard. Administrators manage the catalogue, fulfil
orders, and monitor revenue and stock on an admin dashboard.

The visual direction is *inspired by* elarab.my — the same product category and a dark/gold
luxury palette — but the layout and component design are original.

### Problem statement

Independent perfume retailers in the region sell through social media DMs and spreadsheets.
Customers cannot see what is in stock, compare notes and concentrations, or track an order
after paying. Owners have no view of which products sell, what revenue looks like month to
month, or which lines are about to run out. This application gives customers a real catalogue
and order history, and gives the owner the operational dashboard they currently lack.

### Objectives

1. Let a customer discover a perfume by brand, scent category, and price, and complete a
   purchase without leaving the application.
2. Let an administrator perform full CRUD on the catalogue and advance orders through
   fulfilment states.
3. Surface sales, order-status, and low-stock insight to the administrator as a
   data-driven dashboard with charts.
4. Enforce role separation so that catalogue and order management are reachable only by
   administrators, on both the API and the frontend.

### Target users

- **Customer** — browses, reviews, carts, wishlists, orders, views their own spend history.
- **Admin** — manages brands, categories, perfumes, user roles, and order fulfilment;
  monitors revenue and stock.

---

## 2. Tech stack

Fixed by the course brief:

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core Web API (net10.0) |
| ORM | Entity Framework Core 10 (code-first + migrations) |
| Database | SQL Server (submission/demo) · SQLite (local development) |
| Frontend | React 19 + React Router + Axios |
| Auth | JWT bearer tokens with role claims |

Team additions (Tailwind is listed as optional in the brief; the rest are not restricted):

| Concern | Choice | Reason |
|---|---|---|
| Build tool | Vite | Fast HMR; the standard React scaffold |
| Language | TypeScript | shadcn/ui targets TS; types are the contract between 3 members |
| Styling | Tailwind CSS v4 | Required by shadcn/ui |
| Components | shadcn/ui | Accessible primitives; supports the Visual Aids rubric |
| Charts | Recharts | What `shadcn/ui`'s chart component wraps |
| Forms | react-hook-form + zod | Frontend validation feeding shadcn `Form` |
| Toasts | sonner | User-friendly error feedback |

> **Note on the database:** SQL Server has no native macOS build — Microsoft ships it only
> as a Linux container or a Windows install, and the team's development machine is an Intel
> Mac without a container engine. The project therefore supports **two providers selected by
> configuration**: SQLite for day-to-day development (nothing to install, works everywhere the
> team works) and SQL Server for the final build, submission, and Part 2 demo, which is what
> the brief requires. The C# model is identical; each provider carries its own migration set
> under `Data/Migrations/<Provider>/`, because EF Core cannot hold two providers' migrations
> under one context. One provider-specific adjustment is needed: SQLite has no decimal type,
> so `AppDbContext` maps decimals to REAL on SQLite only — otherwise EF Core stores them as
> TEXT and `ORDER BY Price` sorts lexicographically, placing 9.00 after 100.00.

> **Note on ".NET Framework":** .NET Framework is Windows-only and is not the brief's
> requirement. The brief mandates **ASP.NET Core**, which is what this project uses.
> The development machine is an Intel Mac (x86_64) running .NET SDK 10.0.203.

---

## 3. Architecture

A single ASP.NET Core Web API project organised by **vertical feature slice**, plus a single
Vite React application organised by matching feature folders.

### Why vertical slices

Three alternatives were considered:

- **Classic folders** (`Controllers/`, `Models/`, `Services/`) — all three members edit the
  same directories; highest merge-conflict surface.
- **Layered solution** (`.Api` / `.Core` / `.Infrastructure`) — architecturally tidy, but every
  feature touches every project, and a three-project solution costs presentation time to
  explain in a 10–15 minute slot.
- **Vertical feature slices** — *chosen.* Each member owns whole folders. Merge conflicts are
  near zero, and the folder structure maps one-to-one onto the task split, which makes
  "every member explains their own contribution" (Part 2) straightforward.

Shared concerns that cannot be sliced — entities, `DbContext`, JWT, error middleware — live in
`Domain/`, `Data/`, and `Common/`, owned by Member 1 and changed only by agreement.

### Repository layout

```
perfume-store/
├── README.md                           # setup + run instructions
├── .github/CODEOWNERS                  # path → member ownership
├── backend/
│   ├── PerfumeStore.slnx
│   └── PerfumeStore.Api/
│       ├── Domain/                     # 9 entities + enums        [M1]
│       ├── Data/
│       │   ├── AppDbContext.cs
│       │   ├── Configurations/         # IEntityTypeConfiguration per entity
│       │   ├── Migrations/
│       │   └── DbSeeder.cs
│       ├── Common/
│       │   ├── Auth/JwtTokenService.cs
│       │   ├── Errors/ExceptionMiddleware.cs
│       │   └── Paging/PagedResult.cs
│       ├── Features/
│       │   ├── Auth/                   [M1]
│       │   ├── Users/                  [M1]
│       │   ├── Catalog/                [M2]  Brands, Categories, Perfumes
│       │   ├── Reviews/                [M2]
│       │   ├── Cart/                   [M3]
│       │   ├── Wishlist/               [M3]
│       │   ├── Orders/                 [M3]
│       │   └── Dashboard/              [M3]
│       ├── Program.cs
│       └── appsettings.Development.json
├── frontend/
│   ├── vite.config.ts
│   ├── components.json                 # shadcn config
│   └── src/
│       ├── components/ui/              # shadcn primitives (shared)
│       ├── components/layout/          # Navbar, Footer, Shell (shared)
│       ├── features/
│       │   ├── auth/                   [M1]
│       │   ├── admin/                  [M1] user & role management
│       │   ├── catalog/                [M2]
│       │   ├── cart/                   [M3]
│       │   ├── orders/                 [M3]
│       │   └── dashboard/              [M3]
│       ├── lib/
│       │   ├── api.ts                  # axios instance + JWT interceptor
│       │   └── utils.ts
│       ├── routes/                     # router config, ProtectedRoute, RoleRoute
│       └── types/api.ts                # shared API contract types
└── docs/
    ├── superpowers/specs/              # this document
    └── team/
        ├── member-1/TASKS.md
        ├── member-2/TASKS.md
        └── member-3/TASKS.md
```

### Data flow

```
React feature component
  → feature API module (e.g. features/catalog/api.ts)
    → lib/api.ts  (axios: baseURL, Authorization: Bearer <jwt>, 401 → logout)
      → ASP.NET Core controller  [Authorize(Roles = "...")]
        → feature service        (business rules, validation)
          → AppDbContext         (EF Core)
            → SQL Server
```

Errors return on the same path in reverse as RFC 7807 `ProblemDetails`, are normalised by
`lib/api.ts`, and surface either as inline field errors or a `sonner` toast.

---

## 4. Domain model

Nine entities.

The **Owner** column names the member responsible for that entity's *feature slice* — its
endpoints, services, and React pages. The entity classes themselves are all authored by
Member 1 during Sprint 0 (§10), because they are a single shared contract and cannot be
written piecemeal.

```
User ──1:*── Order ──1:*── OrderItem ──*:1── Perfume ──*:1── Brand
 │                                              │   │
 ├──1:*── Review ────────────────────────────────┘   └──*:1── Category
 ├──1:*── WishlistItem ───────────────────────────┐
 └──1:*── CartItem ───────────────────────────────┘
```

| Entity | Fields | Owner |
|---|---|---|
| `User` | Id, Email, PasswordHash, FullName, Role, CreatedAt | M1 |
| `Brand` | Id, Name, Slug, Country, LogoUrl, Description | M2 |
| `Category` | Id, Name, Slug, Description | M2 |
| `Perfume` | Id, Name, Slug, BrandId, CategoryId, Description, Price, VolumeMl, Concentration, StockQty, ImageUrl, IsActive, CreatedAt | M2 |
| `Review` | Id, PerfumeId, UserId, Rating, Comment, CreatedAt | M2 |
| `CartItem` | Id, UserId, PerfumeId, Quantity | M3 |
| `WishlistItem` | Id, UserId, PerfumeId, CreatedAt | M3 |
| `Order` | Id, UserId, OrderNumber, Status, Subtotal, Total, ShippingAddress, PlacedAt | M3 |
| `OrderItem` | Id, OrderId, PerfumeId, UnitPrice, Quantity | M3 |

### Enums

- `UserRole`: `Admin`, `Customer`
- `OrderStatus`: `Pending`, `Paid`, `Shipped`, `Delivered`, `Cancelled`
- `Concentration`: `EauDeToilette`, `EauDeParfum`, `Parfum`, `Attar`, `Oil`

### Constraints

- Unique index on `User.Email`, `Brand.Slug`, `Category.Slug`, `Perfume.Slug`.
- Unique composite index on `(UserId, PerfumeId)` for `CartItem`, `WishlistItem`, and
  `Review` — a customer may review a given perfume once.
- `Review.Rating` constrained to 1–5.
- `Perfume.StockQty >= 0`; checkout fails if any line exceeds available stock.
- `OrderItem.UnitPrice` is a snapshot of `Perfume.Price` at checkout, so later price changes
  do not rewrite order history.
- `Brand` and `Category` deletes are restricted while perfumes reference them; `Perfume`
  deletes are soft (`IsActive = false`) so existing `OrderItem` rows stay intact.

### Seed data

One admin (`admin@perfumestore.local`), two sample customers, 6 brands, 5 categories,
~24 perfumes with images, and ~15 historical orders spread across the previous six months so
the admin dashboard charts have something real to plot on first run.

---

## 5. API surface

All routes are prefixed `/api`. `[Auth]` requires a valid token; `[Admin]` requires
`role = Admin`; unmarked routes are public.

### Member 1 — Auth & Users

| Method | Route | Access |
|---|---|---|
| POST | `/auth/register` | public |
| POST | `/auth/login` | public |
| GET | `/auth/me` | [Auth] |
| GET | `/users` | [Admin] |
| GET | `/users/{id}` | [Admin] |
| PUT | `/users/{id}/role` | [Admin] |
| DELETE | `/users/{id}` | [Admin] |

### Member 2 — Catalog & Reviews

| Method | Route | Access |
|---|---|---|
| GET | `/brands`, `/brands/{id}` | public |
| POST / PUT / DELETE | `/brands`, `/brands/{id}` | [Admin] |
| GET | `/categories`, `/categories/{id}` | public |
| POST / PUT / DELETE | `/categories`, `/categories/{id}` | [Admin] |
| GET | `/perfumes` | public |
| GET | `/perfumes/{slug}` | public |
| POST / PUT / DELETE | `/perfumes`, `/perfumes/{id}` | [Admin] |
| GET | `/perfumes/{id}/reviews` | public |
| POST | `/perfumes/{id}/reviews` | [Auth] |
| DELETE | `/reviews/{id}` | [Auth] owner or [Admin] |

`GET /perfumes` query parameters: `q`, `brandId`, `categoryId`, `minPrice`, `maxPrice`,
`concentration`, `sort` (`newest|price_asc|price_desc|rating`), `page`, `pageSize`.
Returns `PagedResult<PerfumeListItem>`.

### Member 3 — Cart, Wishlist, Orders, Dashboard

| Method | Route | Access |
|---|---|---|
| GET | `/cart` | [Auth] |
| POST | `/cart/items` | [Auth] |
| PUT | `/cart/items/{id}` | [Auth] |
| DELETE | `/cart/items/{id}` | [Auth] |
| GET | `/wishlist` | [Auth] |
| POST | `/wishlist` | [Auth] |
| DELETE | `/wishlist/{perfumeId}` | [Auth] |
| POST | `/orders` | [Auth] checkout from cart |
| GET | `/orders` | [Auth] own orders |
| GET | `/orders/{id}` | [Auth] owner or [Admin] |
| GET | `/orders/all` | [Admin] |
| PUT | `/orders/{id}/status` | [Admin] |
| GET | `/dashboard/customer` | [Auth] |
| GET | `/dashboard/admin` | [Admin] |

`POST /orders` is the one transactional operation: it reads the caller's cart, re-validates
every line against current stock and price, decrements `StockQty`, writes `Order` +
`OrderItem` rows, clears the cart, and commits — all inside one EF Core transaction.

---

## 6. Authentication & authorisation

- Passwords hashed with ASP.NET Core `PasswordHasher<User>` (PBKDF2). Plaintext is never
  stored or logged.
- Login issues a JWT containing `sub`, `email`, `name`, and `role`, signed HS256, expiring in
  2 hours. The signing key lives in `appsettings.Development.json` for local development and
  in user-secrets/environment variables otherwise; it is never committed with a real value.
- **API enforcement:** `[Authorize]` and `[Authorize(Roles = "Admin")]` on controllers and
  actions. Ownership checks (a customer reading another customer's order) are explicit
  service-level checks returning 403.
- **Frontend enforcement:** `ProtectedRoute` redirects anonymous users to `/login`;
  `RoleRoute` renders a 403 page for authenticated non-admins. Admin navigation links are
  hidden when `role !== 'Admin'`. This is presentation only — the API is the real boundary.
- The axios response interceptor clears the token and redirects to `/login` on any 401.

Token storage is `localStorage`, read once into `AuthContext` on boot. This is the pragmatic
choice for a coursework SPA; the brief explicitly places advanced authentication (refresh
token rotation, httpOnly cookies) outside the graded scope, and it is recorded as future work.

---

## 7. Dashboards

### Customer dashboard — `GET /dashboard/customer`

Total orders, total spend, active wishlist count, the five most recent orders with status, and
a **spend-over-the-last-6-months line chart**.

### Admin dashboard — `GET /dashboard/admin`

Revenue this month, order count by status, total customers, and:

- **Revenue by month** — bar chart, last 6 months
- **Orders by status** — donut chart
- **Top 5 best-selling perfumes** — horizontal bar chart, by units sold
- **Low stock** — table of active perfumes with `StockQty < 10`

All aggregates are computed in SQL via EF Core `GroupBy` projections, not by loading entities
into memory. Each endpoint returns a single response object so the dashboard makes one request
per role.

---

## 8. Validation & error handling

### Backend

- DataAnnotations on every request DTO (`[Required]`, `[EmailAddress]`, `[Range]`,
  `[StringLength]`); `ApiController` converts failures to a 400 `ValidationProblemDetails`
  automatically.
- Domain rules enforced in feature services and raised as typed exceptions:
  `NotFoundException` → 404, `ForbiddenException` → 403, `ConflictException` → 409,
  `DomainValidationException` → 400 with a field-keyed `errors` dictionary.
- A single `ExceptionMiddleware` maps every exception to RFC 7807 `ProblemDetails`. Unhandled
  exceptions log the stack trace server-side and return a generic 500 body — internals are
  never leaked to the client.

Rules worth demonstrating: duplicate email on register, duplicate review, rating outside 1–5,
checkout exceeding available stock, deleting a brand that still has perfumes.

### Frontend

- `react-hook-form` + `zod` resolvers on every form, wired through shadcn's `Form`
  components so each field renders its own message.
- `lib/api.ts` normalises `ProblemDetails` into `{ message, fieldErrors }`. Field errors are
  pushed back into the originating form via `setError`, so a backend-only rule such as
  "email already registered" appears under the email input, not in a generic alert.
- Everything else surfaces as a `sonner` toast. Route-level failures render dedicated 403 and
  404 pages.

### Demo path for the rubric

Submit the registration form with a known-duplicate email: the frontend `zod` schema passes,
the backend rejects with 409, and the message lands inline under the email field. One
interaction demonstrating both layers.

---

## 9. Testing

The rubric does not award marks for automated tests, so investment is deliberately limited to
logic that can silently be wrong:

- **xUnit** unit tests for `OrderService` — total calculation, stock decrement, and the
  insufficient-stock rejection path, against an EF Core in-memory context.
- A written **manual demo checklist** per member in their `TASKS.md`, covering their
  create → read → update → delete path plus one validation failure, rehearsed before Part 2.

---

## 10. Team task distribution

Work is split as vertical slices so each member owns a complete feature end-to-end — backend
entity, API, and React pages — and can demonstrate and explain it independently in Part 2.
Ownership is recorded in `.github/CODEOWNERS` and detailed in `docs/team/member-N/TASKS.md`.

### Member 1 — Authentication, Users & Foundations
*Primary rubric target: Authentication & Role Control (15 marks)*

- `Domain/` entities and enums, `AppDbContext`, entity configurations, initial migration,
  `DbSeeder`
- `JwtTokenService`, password hashing, `ExceptionMiddleware`, CORS, Swagger, `PagedResult`
- Auth and Users endpoints
- Frontend: `AuthContext`, login and register pages, `lib/api.ts` interceptors,
  `ProtectedRoute`, `RoleRoute`, app shell and navbar auth state, admin user/role table
- Owns `README.md` and the local setup instructions

### Member 2 — Catalog & Reviews
*Primary rubric target: Core Feature Implementation (20) + CRUD API Coverage (10)*

- `Brand`, `Category`, `Perfume` CRUD with slug generation and soft delete
- Filtering, sorting, and pagination on `GET /perfumes`
- Review endpoints with the one-review-per-user rule
- Frontend: landing page, product grid, filter sidebar, product detail, review list and form,
  admin catalogue management forms

### Member 3 — Cart, Orders & Dashboards
*Primary rubric target: Dashboard & React API Integration (15 marks)*

- Cart and wishlist CRUD; transactional checkout; admin order-status transitions
- Dashboard aggregate endpoints for both roles
- Frontend: cart, checkout, order history and detail, wishlist, and both dashboards with
  Recharts visualisations

### Sprint 0 — the shared contract

Before feature work begins, three artefacts are written and reviewed by all three members:

1. `backend/PerfumeStore.Api/Domain/` — all nine entities and enums
2. `frontend/src/types/api.ts` — request and response types for every endpoint in §5
3. The initial EF Core migration and seed data

Member 1 authors these; Members 2 and 3 review and sign off. Without this step Member 3
cannot begin `OrderItem` until Member 2 has finished `Perfume`, which serialises the whole
project. After sign-off, the three slices proceed in parallel against a frozen contract; any
change to a shared file requires agreement from all three.

### Phasing

| Phase | Work |
|---|---|
| 0 | Scaffold, shared contract, migrations (both providers), seed |
| 1 | Auth end-to-end (M1) · Catalog CRUD API (M2) · Cart + Order API (M3) |
| 2 | Admin users UI (M1) · Catalog + detail pages (M2) · Cart, checkout, orders UI (M3) |
| 3 | Reviews (M2) · Dashboards + charts (M3) · Role guards polish (M1) |
| 4 | Validation sweep, error pages, seed realism, demo checklists, slides |

---

## 11. Non-goals

Explicitly out of scope, to be listed as future enhancements in Part 2:

- Real payment processing — checkout records an order; no gateway integration
- Email delivery (order confirmation, password reset)
- Refresh token rotation and httpOnly cookie sessions
- Image upload — perfumes reference image URLs; no file storage
- Internationalisation and Arabic RTL layout
- Production deployment and CI/CD

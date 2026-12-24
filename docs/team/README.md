# Team guide

The work was split into three complete features. Each member owns the database side, the API and
the pages of their part, and presents it.

| | Name | Part | Guide |
|---|---|---|---|
| Member 1 | _write your name_ | Login, users and foundations | [member-1.md](member-1.md) |
| Member 2 | _write your name_ | Home page, catalogue and reviews | [member-2.md](member-2.md) |
| Member 3 | _write your name_ | Cart, orders and dashboards | [member-3.md](member-3.md) |

## How to prepare

1. Get the project running with the [setup guide](../SETUP.md).
2. Read your guide. It lists your pages, the files to read in order, the slides to make, a demo
   script and likely questions.
3. Skim [ARCHITECTURE.md](../ARCHITECTURE.md), at least the request path, the database diagram
   and the design decisions for your part.
4. Rehearse your demo twice with clean data.

## Who owns which page

| Page | Address | Owner |
|---|---|---|
| Home | `/` | Member 2 |
| Login and register | `/login` | Member 1 |
| Catalogue | `/perfumes` | Member 2 |
| Perfume details and reviews | `/perfumes/:slug` | Member 2 |
| Cart and cart drawer | `/cart` | Member 3 |
| Checkout | `/checkout` | Member 3 |
| Customer dashboard | `/account` | Member 3 |
| Order history and details | `/account/orders`, `/account/orders/:id` | Member 3 |
| Wishlist | `/account/wishlist` | Member 3 |
| Admin dashboard | `/admin` | Member 3 |
| Admin orders | `/admin/orders`, `/admin/orders/:id` | Member 3 |
| Admin perfumes, brands, categories | `/admin/perfumes`, `/admin/brands`, `/admin/categories` | Member 2 |
| Admin users | `/admin/users` | Member 1 |
| 403 and 404 pages | any forbidden or unknown address | Member 1 |

## Who owns which code

| | Backend (`backend/PerfumeStore.Api/`) | Frontend (`frontend/src/`) |
|---|---|---|
| Member 1 | `Program.cs`, `Common/`, `Features/Auth`, `Features/Users` | `App.tsx`, `main.tsx`, `routes/`, `lib/api.ts`, `lib/session.ts`, `components/layout/`, `features/auth`, `features/admin` |
| Member 2 | `Features/Catalog`, `Features/Reviews` | `features/landing`, `features/catalog` |
| Member 3 | `Features/Cart`, `Features/Wishlist`, `Features/Orders`, `Features/Dashboard`, `Data/StockTransaction.cs` | `features/cart`, `features/orders`, `features/dashboard`, `lib/shipping.ts` |
| Shared | `Domain/`, the rest of `Data/` (written by Member 1, agreed by all) | `types/api.ts`, `components/ui/`, `lib/format.ts`, `lib/cn.ts` |

## Presentation plan (about 12 minutes)

| Section | Who | Minutes |
|---|---|---|
| Title, problem, objectives, users | Member 2 | 1.5 |
| Technology, architecture, database | Member 1 | 1.5 |
| Demo: register, login, roles | Member 1 | 2 |
| Demo: catalogue, filters, reviews, product management | Member 2 | 2 |
| Demo: cart, checkout, orders, dashboards | Member 3 | 2 |
| Testing, and one validation example | Member 3 | 1 |
| Challenges, contributions, future work | Everyone | 1.5 |
| Questions | Everyone | the rest |

The problem, objectives, users, database diagram and future work are ready to copy from
[ARCHITECTURE.md](../ARCHITECTURE.md). Test numbers are in [TESTING.md](../TESTING.md).

## Before the presentation

- [ ] Everyone has run the project on their own laptop
- [ ] The demo laptop uses SQL Server ([how](../SETUP.md#using-sql-server))
- [ ] The database has been reset to clean sample data
- [ ] Both servers are running and the three accounts can log in
- [ ] Swagger is open in a second tab for Member 1

# Maison Saffra — Perfume Store

A full-stack perfume shop built as a three-person group project. Customers browse, review,
save and order perfumes. Administrators manage the catalogue, users and orders, and follow
sales on a dashboard.

| Layer | Technology |
|---|---|
| Backend | ASP.NET Core Web API (.NET 10), Entity Framework Core 10 |
| Database | SQLite by default, SQL Server for the final demo |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, Recharts |
| Security | JWT login with two roles: Customer and Admin |
| Tests | xUnit (backend), Playwright (browser) |

## Quick start

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and
[Node.js](https://nodejs.org) 22.12 or newer. There is no database to install.

```bash
git clone https://github.com/Anas-kj/perfume-store.git
cd perfume-store
```

Terminal 1, the API:

```bash
cd backend
dotnet run --project PerfumeStore.Api
```

Terminal 2, the website:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. The API's test page is at <http://localhost:5282/swagger>.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@perfumestore.local` | `Admin123!` |
| Customer | `layla@example.com` | `Customer123!` |
| Customer | `omar@example.com` | `Customer123!` |

If something does not work, see the full [setup guide](docs/SETUP.md).

## Documentation

| Read this | To |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Install and run it on Windows, macOS or Linux, use SQL Server, fix common problems |
| [docs/team/README.md](docs/team/README.md) | See who did what and how to split the presentation |
| [docs/team/member-1.md](docs/team/member-1.md) | Prepare Member 1's slides: login, users and foundations |
| [docs/team/member-2.md](docs/team/member-2.md) | Prepare Member 2's slides: home page, catalogue and reviews |
| [docs/team/member-3.md](docs/team/member-3.md) | Prepare Member 3's slides: cart, orders and dashboards |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Understand the structure, database, API and design decisions |
| [docs/TESTING.md](docs/TESTING.md) | Run the tests and see what they cover |

## Folder map

```
backend/
  PerfumeStore.Api/
    Domain/        the 9 entities
    Data/          EF Core context, table rules, migrations, sample data
    Common/        login tokens, error handling, paging, startup
    Features/      one folder per feature: Auth, Users, Catalog, Reviews,
                   Cart, Wishlist, Orders, Dashboard
  PerfumeStore.Tests/
frontend/
  src/
    features/      one folder per feature: auth, admin, landing, catalog,
                   cart, orders, dashboard
    components/    shared layout and UI pieces
    routes/        route guards and error pages
    lib/           API client, login session, formatting
  e2e/             browser tests, one file per member
docs/
```

## Credits

The Kilian, Parfums de Marly and Byredo bottles are our own illustrations. The Amouage and
Creed photos and all logos belong to their brands and are used for coursework only. The
store's name and contact details are made up.

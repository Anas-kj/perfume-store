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
[Node.js](https://nodejs.org) 22.12 or newer. There is no database to install: the first start
creates one and fills it with sample data.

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

Open <http://localhost:5173> and log in with one of the sample accounts. The API's test page is
at <http://localhost:5282/swagger>.

| Role | Email | Password |
|---|---|---|
| Admin | `admin@perfumestore.local` | `Admin123!` |
| Customer | `layla@example.com` | `Customer123!` |
| Customer | `omar@example.com` | `Customer123!` |

If something does not work, see the full [setup guide](docs/SETUP.md).

## Database setup and sample data

**Seeding is automatic.** Each time the API starts, it creates any missing tables. If there are no
perfumes yet, it also adds the sample data, so there is no script to run:

| Data | Amount | Where to see it |
|---|---|---|
| Users | 3: one admin, two customers | Admin area, Users |
| Brands and categories | 5 of each | Catalogue filters |
| Perfumes | 26, with prices, stock and pictures | Home page and catalogue |
| Reviews | 6 | Perfume pages |
| Orders | 15 over six months, in every status | Admin dashboard and orders, customers' order history |

The admin account shows the most: dashboard charts, users, orders and the catalogue.

### Option 1: SQLite (default)

Nothing to set up. The database is the file `backend/PerfumeStore.Api/perfumestore.db`.

### Option 2: SQL Server

1. Install [SQL Server Express](https://www.microsoft.com/sql-server/sql-server-downloads), or
   start one with Docker:

   ```bash
   docker run -d --name perfume-sql -p 1433:1433 -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD=Choose-A-Password1 mcr.microsoft.com/mssql/server:2022-latest
   ```

2. Tell the API to use it:

   ```bash
   cd backend/PerfumeStore.Api
   dotnet user-secrets set "Database:Provider" "SqlServer"
   ```

   Then run **one** of these. For Docker:

   ```bash
   dotnet user-secrets set "ConnectionStrings:SqlServer" "Server=localhost,1433;Database=PerfumeStore;User Id=sa;Password=Choose-A-Password1;TrustServerCertificate=True"
   ```

   For SQL Server Express on Windows:

   ```powershell
   dotnet user-secrets set "ConnectionStrings:SqlServer" "Server=localhost\SQLEXPRESS;Database=PerfumeStore;Trusted_Connection=True;TrustServerCertificate=True"
   ```

3. Start the API as in the quick start. It creates the `PerfumeStore` database and adds the same
   sample data.

To go back to SQLite, run `dotnet user-secrets remove "Database:Provider"` in the same folder.

### Reset and seed again

This erases everything in the store's database. Stop the API, then:

- **SQLite:** delete `perfumestore.db` in `backend/PerfumeStore.Api`, and the `-shm` and `-wal`
  files next to it if present.
- **SQL Server:** run `DROP DATABASE PerfumeStore;` in SQL Server Management Studio, or with
  Docker:

  ```bash
  docker exec perfume-sql /opt/mssql-tools18/bin/sqlcmd -C -S localhost -U sa -P Choose-A-Password1 -Q "DROP DATABASE PerfumeStore"
  ```

Start the API again and the sample data is back.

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

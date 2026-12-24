# Setup guide

How to run the project on your own laptop. It takes about ten minutes the first time, most of
it downloads.

## 1. Install the tools

| Tool | Version | Check with |
|---|---|---|
| Git | any | `git --version` |
| .NET SDK | 10.0 | `dotnet --version` |
| Node.js | 22.12 or newer (20.19+ also works) | `node -v` |

**Windows** (PowerShell):

```powershell
winget install Git.Git
winget install Microsoft.DotNet.SDK.10
winget install OpenJS.NodeJS.LTS
```

**macOS** (with [Homebrew](https://brew.sh)):

```bash
brew install git node
brew install --cask dotnet-sdk
```

**Linux**: install the .NET SDK by following
[Microsoft's instructions](https://learn.microsoft.com/dotnet/core/install/linux) and Node.js
from [nodejs.org](https://nodejs.org/en/download).

Close and reopen the terminal afterwards, then run the checks in the table.

## 2. Get the code

```bash
git clone https://github.com/Anas-kj/perfume-store.git
cd perfume-store
```

Already have it? Run `git checkout main` and `git pull`.

## 3. Start the API

```bash
cd backend
dotnet run --project PerfumeStore.Api
```

Wait for `Now listening on: http://localhost:5282` and leave the terminal open. The first start
creates the database file `backend/PerfumeStore.Api/perfumestore.db` and fills it with 5 brands,
26 perfumes, 3 users, 6 reviews and 15 orders spread over six months.

## 4. Start the website

In a **second** terminal, from the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open <http://localhost:5173>. `npm install` is only needed the first time and after pulling
changes to `package.json`.

## 5. Log in

| Role | Email | Password |
|---|---|---|
| Admin | `admin@perfumestore.local` | `Admin123!` |
| Customer | `layla@example.com` | `Customer123!` |
| Customer | `omar@example.com` | `Customer123!` |

To stop, press `Ctrl+C` in both terminals.

## Trying the API in Swagger

1. Open <http://localhost:5282/swagger>.
2. Run `POST /api/auth/login` with one of the accounts above.
3. Copy the `token` value from the answer.
4. Click **Authorize**, paste the token and confirm.

Admin endpoints now work with the admin account and answer **403** with a customer account.

## Starting again with clean data

Stop the API, delete `backend/PerfumeStore.Api/perfumestore.db` (and the `-shm` and `-wal` files
next to it, if present), then start the API again. Do this before a demo.

## Using SQL Server

The course asks for SQL Server, so use it for the final demo. The code is the same: only two
settings change.

**1. Have a SQL Server.** On Windows, install
[SQL Server Express](https://www.microsoft.com/sql-server/sql-server-downloads). On macOS or
Linux, use Docker:

```bash
docker run -d --name perfume-sql -p 1433:1433 \
  -e ACCEPT_EULA=Y -e MSSQL_SA_PASSWORD='Choose-A-Password1' \
  mcr.microsoft.com/mssql/server:2022-latest
```

**2. Save the settings on your own machine**, outside the repository:

```bash
cd backend/PerfumeStore.Api
dotnet user-secrets set "Database:Provider" "SqlServer"
```

For SQL Server Express on Windows:

```powershell
dotnet user-secrets set "ConnectionStrings:SqlServer" "Server=localhost\SQLEXPRESS;Database=PerfumeStore;Trusted_Connection=True;TrustServerCertificate=True"
```

For Docker:

```bash
dotnet user-secrets set "ConnectionStrings:SqlServer" "Server=localhost,1433;Database=PerfumeStore;User Id=sa;Password=Choose-A-Password1;TrustServerCertificate=True"
```

**3. Start the API as usual.** It creates the tables and sample data. The log says
`Database ready (Microsoft.EntityFrameworkCore.SqlServer)`.

To go back to SQLite: `dotnet user-secrets remove "Database:Provider"`.

## Settings

| Setting | Where | Default |
|---|---|---|
| `Database:Provider` | `appsettings.json` or user-secrets | `Sqlite` |
| `ConnectionStrings:Sqlite`, `ConnectionStrings:SqlServer` | same | a local file / a placeholder |
| `Jwt:Key` | `appsettings.Development.json` holds a shared practice key | must be 32+ characters |
| `Cors:AllowedOrigins` | `appsettings.json` | `http://localhost:5173` |
| `VITE_API_URL` | `frontend/.env.local` | `http://localhost:5282/api` |

The practice `Jwt:Key` is public, so it is only for development. Outside development the API
refuses to start until you provide a key through the `Jwt__Key` environment variable.

## Common problems

| What you see | What to do |
|---|---|
| "We could not reach the store" on the website | The API is not running. Start it (step 3) and refresh |
| `dotnet` or `npm` is not recognised | Reopen the terminal. If it persists, reinstall the tool |
| `NETSDK1045 … does not support targeting .NET 10.0` | You have an older SDK. Install .NET 10 |
| Vite complains about the Node.js version | Update Node.js to 22.12 or newer |
| `address already in use` on port 5282 | Another copy of the API is running. Close that terminal |
| Vite says another dev process is already running | The website is already running in another terminal. Use that one |
| Website opens on a port other than 5173 and shows no data | The API only accepts port 5173. Free that port and restart |
| Old products or wrong pictures | Your database is from an older version. See "Starting again with clean data" |
| PowerShell: "running scripts is disabled" for `npm` | Use `npm.cmd` instead, or the Command Prompt |

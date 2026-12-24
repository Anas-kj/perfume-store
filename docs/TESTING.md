# Testing

| Tool | What it does | Tests |
|---|---|---|
| [xUnit](https://xunit.net) | Runs the backend tests | 33 |
| `WebApplicationFactory` (ASP.NET Core) | Starts the real API in memory so xUnit can send it requests | used by 25 of the 33 |
| [Playwright](https://playwright.dev) | Opens the website in a real browser and clicks through it like a user | 15 |
| TypeScript and [Oxlint](https://oxc.rs) | Find mistakes in the frontend code without running it | — |
| Swagger UI | Trying the API by hand | — |

Every test run uses its own temporary database, so your data is never touched.

## Backend tests

```bash
cd backend
dotnet test PerfumeStore.slnx
```

If your API is running, stop it first: on Windows it locks the files being rebuilt.

| File | Slice | Covers |
|---|---|---|
| `Api/AuthAndUsersTests.cs` | Member 1 | Duplicate email, wrong password, 401/403/200 on admin endpoints, tampered token, role change, protected deletes |
| `Api/CatalogAndReviewsTests.cs` | Member 2 | Filtering, sorting and paging, full CRUD, validation by field, soft delete, one review per customer |
| `Api/CartOrdersAndDashboardTests.cs` | Member 3 | Stock limits, private carts, wishlist to cart, order and cancel, two buyers for the last bottle, dashboard data, revenue only from paid orders |
| `OrderServiceTests.cs` | Member 3 | Delivery fee around RM 300, price snapshot, nothing saved when checkout fails, stock returned once, final statuses |

To run only your own: `dotnet test PerfumeStore.slnx --filter AuthAndUsersTests`

The 25 API tests can also run on SQL Server. Set `TEST_SQLSERVER` to a connection string without a
database name; the tests create temporary databases and delete them.

```bash
TEST_SQLSERVER="Server=localhost,1433;User Id=sa;Password=Choose-A-Password1;TrustServerCertificate=True" \
  dotnet test PerfumeStore.slnx
```

In PowerShell, set it first with `$env:TEST_SQLSERVER = "…"`.

## Browser tests

```bash
cd frontend
npm install
npx playwright install chromium
npm run test:e2e
```

The second command downloads a test browser and is only needed once. Playwright builds the
website and starts it with its own API on ports 5199 and 5299. The API is rebuilt here too, so
stop yours first on Windows.

| File | Slice | Covers |
|---|---|---|
| `e2e/member-1-auth.spec.ts` | Member 1 | Register and login errors, return to the wanted page, 403 page, logout, promote and delete a user, every page opens without errors |
| `e2e/member-2-catalog.spec.ts` | Member 2 | Home page, filters in the address bar, review once and delete, create/edit/remove a perfume, blocked brand delete |
| `e2e/member-3-orders.spec.ts` | Member 3 | Wishlist to delivered order, stock limit, admin charts, customer dashboard |

To watch your own tests run: `npx playwright test member-2 --headed`. After a failure,
`npx playwright show-report` shows screenshots and every step.

## Code checks

```bash
cd frontend
npm run lint
npm run build
```

## Last full run

24 December 2026, on Linux with .NET SDK 10.0.405, Node.js 26 and Chromium:

| Check | Result |
|---|---|
| Backend tests on SQLite | 33 of 33 passed |
| Backend tests with SQL Server 2022 | 33 of 33 passed (the 25 API tests ran on it) |
| Browser tests | 15 of 15 passed |
| Lint and production build | no errors |

The setup steps have not been tried on Windows or macOS yet. Each member should run them once on
their own laptop before the presentation.

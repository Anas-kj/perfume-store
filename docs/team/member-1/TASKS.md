# Member 1 — Authentication, Users & Foundations

**Primary rubric target:** Part 1 — Authentication & Role Control (**15 marks**)
**Secondary:** shares Validation & Error Handling (10 marks)

You own the foundations the other two slices are built on, plus everything to do with
identity and access. You are the only member who touches `Program.cs`, so you are also
responsible for the project starting cleanly on a teammate's machine.

---

## Files you own

```
backend/PerfumeStore.Api/
├── Common/                        # JWT, error middleware, paging, slugs
│   ├── Auth/JwtSettings.cs
│   ├── Auth/JwtTokenService.cs
│   ├── Auth/CurrentUser.cs
│   ├── Errors/AppExceptions.cs
│   ├── Errors/ExceptionMiddleware.cs
│   ├── Paging/PagedResult.cs
│   ├── Paging/QueryableExtensions.cs
│   └── Slugger.cs
├── Features/Auth/                 # AuthDtos, AuthService, AuthController
├── Features/Users/                # UsersController
└── Program.cs

frontend/src/
├── lib/api.ts                     # axios instance + interceptors
├── routes/                        # router config, ProtectedRoute, RoleRoute
├── components/layout/             # Navbar, Footer, Shell
├── features/auth/                 # login, register, AuthContext
└── features/admin/                # user & role management

README.md
```

**Shared files you author** (M2 and M3 must review before merge):
`Domain/`, `Data/`, `frontend/src/types/api.ts`

---

## Tasks

### Phase 0 — Sprint 0 ✅ complete

- [x] All 9 entities + 3 enums in `Domain/`
- [x] `AppDbContext` with one `IEntityTypeConfiguration` per entity
- [x] Unique indexes: `User.Email`, all slugs, `OrderNumber`, and the composite
      `(UserId, PerfumeId)` on `CartItem` / `WishlistItem` / `Review`
- [x] Check constraints: stock ≥ 0, rating 1–5, quantities > 0
- [x] `InitialCreate` migration
- [x] `DbSeeder` — admin, 2 customers, 5 brands, 5 categories, 26 perfumes,
      6 reviews, 15 back-dated orders
- [x] `ExceptionMiddleware` → RFC 7807 `ProblemDetails`
- [x] `JwtTokenService` with a `ClaimTypes.Role` claim
- [x] Dual provider: SQLite for local development, SQL Server for submission,
      selected by `Database:Provider`, with a migration set for each
- [x] **`frontend/src/types/api.ts`**

### Phase 1 — Auth API ✅ complete

- [x] `POST /api/auth/register` — hashes with `PasswordHasher<User>` (PBKDF2)
- [x] `POST /api/auth/login` — issues the JWT
- [x] `GET /api/auth/me` — `[Authorize]`
- [x] `GET /api/users` — `[Authorize(Roles = "Admin")]`, with order count and total spend
- [x] `GET /api/users/{id}` — Admin only
- [x] `PUT /api/users/{id}/role` — Admin only
- [x] `DELETE /api/users/{id}` — Admin only
- [x] Swagger "Authorize" button wired to the bearer scheme

### Phase 2 — Frontend scaffold ✅ complete

- [x] `npm create vite@latest frontend -- --template react-ts`
- [x] Tailwind CSS v4 (own components in `components/ui/` instead of shadcn)
- [x] React Router with a layout route
- [x] `lib/api.ts`: axios instance, `baseURL` from `VITE_API_URL`, request interceptor
      attaching `Authorization: Bearer <token>`, response interceptor clearing the token
      and redirecting on 401
- [x] `normalizeApiError()` turning `ProblemDetails` into `{ message, fieldErrors }`
- [x] `AuthContext` — `user`, `login()`, `register()`, `logout()`, `isAdmin`
- [x] `ProtectedRoute` and `RoleRoute`
- [x] `types/api.ts` from §5 of the design doc
- [x] Navbar reflecting auth state; admin links hidden for non-admins
- [x] **Tell M2 and M3 the moment this is merged**

### Phase 3 — Auth UI ✅ complete

- [x] Login page — `react-hook-form` + `zod`, server field errors mapped back into the form
- [x] Register page — same, with password confirmation
- [x] Admin → Users table: list, change role, delete
- [x] 403 Forbidden and 404 Not Found pages

### Phase 5 — Submission

- [ ] README verified on a teammate's clean machine (checked from a fresh clone on
      24 December; still needs a run on someone else's computer)
- [x] `Jwt:Key` moved to user-secrets; no real secret committed
- [x] **Switch `Database:Provider` to `SqlServer`** and run the full demo against a
      real SQL Server instance at least once before the presentation. The brief
      requires SQL Server; SQLite is a local-development convenience only.
      All three demo scripts passed on SQL Server 2022 on 24 December.

---

## Demo script (Part 2)

Rehearse until it runs without notes.

1. Register a new customer → land on the storefront as a signed-in user.
2. **Validation:** register again with the same email → "That email is already registered."
   appears *under the email field*, not in a generic banner. Say out loud that the frontend
   schema passed and the **backend** rejected it — that is the both-layers requirement.
3. Try to open `/admin/users` as that customer → 403 page.
4. In a second tab, call `GET /api/users` in Swagger without a token → **401**. Paste the
   customer's token → **403**. This is the point graders care about: the API is the real
   boundary, not the hidden nav link.
5. Log in as `admin@perfumestore.local` / `Admin123!` → admin links appear.
6. Open Users, promote a customer to Admin, show the row update.
7. Try to delete a customer who has orders → explain the 409 and why orders must not be
   orphaned.

**Be ready to answer:** Where is the role stored? *(a `ClaimTypes.Role` claim inside the
signed JWT)* What stops a user from editing their role client-side? *(the token is
HMAC-SHA256 signed; any tampering fails `ValidateIssuerSigningKey`)*

---

## Known gaps to mention as future work

- Tokens live in `localStorage` — vulnerable to XSS. Production would use an httpOnly cookie
  with refresh-token rotation. The brief places this outside the graded scope.
- No email verification or password reset.

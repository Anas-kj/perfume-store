# Member 1 — Login, users and foundations

You built how people get into the store and what they are allowed to do, plus the base the other
two parts stand on. This matches **Authentication & Role Control (15 marks)**, and part of
Validation & Error Handling (10 marks, shared).

## Your pages

| Page | Address | File in `frontend/src/` | API it uses |
|---|---|---|---|
| Login and register | `/login`, `/login?mode=register` | `features/auth/LoginPage.tsx` | `POST /auth/login`, `POST /auth/register` |
| Admin users | `/admin/users` | `features/admin/UsersAdmin.tsx` | `GET /users`, `PUT /users/{id}/role`, `DELETE /users/{id}` |
| 403 and 404 | any | `routes/ErrorPages.tsx` | — |
| Header, footer, menus | every page | `components/layout/` | — |

## What to read, in this order

**Backend** (`backend/PerfumeStore.Api/`)

1. `Program.cs` — the whole application starts here, in about 35 lines.
2. `Features/Auth/AuthService.cs` — register and login.
3. `Common/Auth/JwtTokenService.cs` — creates the token. Look for `ClaimTypes.Role`.
4. `Common/Startup/AuthSetup.cs` — checks the token on each request.
5. `Features/Users/UsersController.cs` — one `[Authorize(Roles = …)]` line protects the class.
6. `Common/Errors/` — exceptions, and the middleware that turns them into clean answers.
7. `Domain/` and `Data/AppDbContext.cs` — the 9 entities.

**Frontend** (`frontend/src/`)

1. `features/auth/schema.ts` — form rules checked in the browser.
2. `features/auth/LoginPage.tsx` — the form.
3. `features/auth/AuthProvider.tsx` — remembers who is logged in.
4. `lib/api.ts` — adds the token to each request and reads errors.
5. `routes/guards.tsx` — protects pages.

## How login works

1. The form checks the email and password format with zod.
2. `POST /api/auth/login` finds the user and compares the password with its PBKDF2 hash.
3. The API answers with a signed token, valid for 2 hours, containing the user's id and role.
4. The browser stores it: until the window closes, or longer with "Remember me".
5. Every later request sends `Authorization: Bearer <token>`.
6. The API checks the signature, the expiry date and the role before running any code.

## Slides to make

1. **Architecture** — the "How a request travels" diagram from
   [ARCHITECTURE.md](../ARCHITECTURE.md).
2. **Database** — the entity diagram and two or three rules.
3. **Login flow** — the six steps above as a diagram.
4. **Roles** — a table of what a visitor, a customer and an admin can do. Key message: the
   website hides buttons, but the API is the real protection.
5. **Errors** — a screenshot of "That email is already registered." under the email field.

## Demo script

1. Register a new customer. You land on the home page, logged in.
2. Log out and register again with the same email. The error appears **under the email field**.
   Say that the browser check passed and the server refused it: two layers.
3. Log in as that customer and open `/admin/users`. The 403 page appears.
4. In Swagger, call `GET /api/users` without a token: **401**. Authorize with a customer's token:
   **403**.
5. Log in as the admin, open **Users**, and change the new customer to Admin.
6. Try to delete Layla. It is refused because she has orders.

## Questions you may get

- **Where is the role stored?** In the database and, after login, inside the signed token.
- **Can a user change their role in the browser?** They can edit the token, but then the
  signature no longer matches and the API answers 401. A test proves it.
- **How are passwords stored?** Only as salted PBKDF2 hashes, made by ASP.NET Core's
  `PasswordHasher`. Nobody can read the original.
- **Why the same message for an unknown email and a wrong password?** So the form cannot be used
  to find out who has an account.
- **What happens when the token expires?** The API answers 401, the website logs the user out and
  shows the login page when they open a protected page.
- **Why can't an admin remove their own role?** The store could end up with no admin.
- **What would you improve?** Secure cookies with refresh tokens, email verification and password
  reset. Also, a demoted admin keeps access until their current token expires.

## Your tests

`Api/AuthAndUsersTests.cs` (9) and `e2e/member-1-auth.spec.ts` (6).

```bash
cd backend && dotnet test PerfumeStore.slnx --filter AuthAndUsersTests
cd frontend && npx playwright test member-1 --headed
```

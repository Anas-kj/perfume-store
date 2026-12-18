# Task Distribution — Perfume Store Group Project

**Team size:** 3
**Split strategy:** vertical feature slices
**Last updated:** 2026-12-18

---

## 1. How the work is divided

Each member owns one **vertical slice** of the application: the backend entity, its API
endpoints, and its React pages. Nobody owns "just the backend" or "just the UI".

This matters for two concrete reasons:

1. **Part 2 requires every member to explain their own contribution.** With vertical slices,
   each member can demonstrate a complete feature — click through the UI, show the API call,
   show the database row. With a layer split, the frontend member cannot explain where the
   data comes from and the backend member has nothing to demonstrate.
2. **Merge conflicts stay near zero.** Each member works inside folders no one else touches.

| Member | Slice | Primary rubric target | Marks |
|---|---|---|---|
| **Member 1** | Authentication, Users & Foundations | Authentication & Role Control | 15 |
| **Member 2** | Catalog & Reviews | Core Features + CRUD API Coverage | 30 |
| **Member 3** | Cart, Orders & Dashboards | Dashboard & React API Integration | 15 |

Validation & Error Handling (10 marks) is shared: each member validates their own forms and
endpoints, following the single pattern established in Sprint 0.

Detailed task lists, file ownership, and demo scripts:

- [`member-1/TASKS.md`](member-1/TASKS.md)
- [`member-2/TASKS.md`](member-2/TASKS.md)
- [`member-3/TASKS.md`](member-3/TASKS.md)

---

## 2. Ownership map

Machine-readable in [`.github/CODEOWNERS`](../../.github/CODEOWNERS).

### Backend — `backend/PerfumeStore.Api/`

| Path | Owner |
|---|---|
| `Domain/` | **Shared** (authored by M1 in Sprint 0) |
| `Data/` | **Shared** (authored by M1 in Sprint 0) |
| `Common/` | Member 1 |
| `Features/Auth/`, `Features/Users/` | Member 1 |
| `Program.cs` | Member 1 |
| `Features/Catalog/`, `Features/Reviews/` | Member 2 |
| `Features/Cart/`, `Features/Wishlist/` | Member 3 |
| `Features/Orders/`, `Features/Dashboard/` | Member 3 |

### Frontend — `frontend/src/`

| Path | Owner |
|---|---|
| `types/api.ts` | **Shared** (authored by M1 in Sprint 0) |
| `components/ui/` | **Shared** (shadcn primitives — generated, not hand-edited) |
| `lib/api.ts`, `routes/`, `components/layout/` | Member 1 |
| `features/auth/`, `features/admin/` | Member 1 |
| `features/catalog/` | Member 2 |
| `features/cart/`, `features/orders/`, `features/dashboard/` | Member 3 |

### Shared-file rule

`Domain/`, `Data/`, and `types/api.ts` are the contract between the three slices. Changing
them breaks other people's work, so: **any change to a shared file requires all three members
to agree before it is merged.** Everything else, you change freely in your own folders.

---

## 3. Sprint 0 — the shared contract

**Nothing else starts until this is done and signed off.**

| # | Artefact | Author | Reviewers |
|---|---|---|---|
| 1 | `Domain/` — all 9 entities and enums | M1 | M2, M3 |
| 2 | `Data/` — `AppDbContext`, configurations, initial migration, seed data | M1 | M2, M3 |
| 3 | `Common/` — JWT, error middleware, paging | M1 | M2, M3 |
| 4 | `frontend/src/types/api.ts` — request/response types | M1 | M2, M3 |

**Why this exists:** `Order` references `Perfume`. Without an agreed entity model up front,
Member 3 cannot begin `OrderItem` until Member 2 has finished `Perfume`, and the whole
project runs in series instead of in parallel. One day spent here saves a week.

**Status: complete.** Items 1–3 are committed. Item 4 lands with the frontend scaffold.

---

## 4. Phases

| Phase | Member 1 | Member 2 | Member 3 |
|---|---|---|---|
| **0** Sprint 0 | Entities, DbContext, migration, seed, JWT, middleware | Review contract | Review contract |
| **1** APIs | Auth + Users endpoints | Brand/Category/Perfume CRUD | Cart, Wishlist, Order, Dashboard endpoints |
| **2** Frontend scaffold | Vite, Tailwind, shadcn, router, axios, AuthContext, guards | — (blocked on scaffold) | — (blocked on scaffold) |
| **3** Core UI | Login, register, admin users table | Landing, grid, filters, detail page | Cart, checkout, order history |
| **4** Polish | Role guards, 403/404 pages | Reviews, admin catalogue forms | Dashboards + Recharts |
| **5** Submission | Validation sweep, README | Real product images | Demo rehearsal |

Phase 2 is a dependency bottleneck: Members 2 and 3 cannot build pages until the frontend
scaffold exists. While waiting, they finish their Phase 1 APIs and test them in Swagger.

---

## 5. Definition of done

A slice is done when **all** of these are true:

- [ ] Full CRUD works end-to-end from the React UI, not just in Swagger
- [ ] Protected endpoints return **401** when anonymous and **403** for the wrong role
- [ ] Every form validates on the frontend **and** the backend rejects bad input independently
- [ ] At least one validation failure renders inline under the offending field
- [ ] The owner can demo the slice in under 3 minutes without notes

---

## 6. Git workflow

```bash
git checkout -b feat/<slice>-<what>      # e.g. feat/catalog-perfume-crud
# ... work, committing as you go ...
git push -u origin feat/catalog-perfume-crud
# open a PR; one other member reviews; then merge
```

Rules:

- **Never commit directly to `main`.** One broken push blocks the other two members.
- **One slice per branch.** Keeps reviews small and conflicts rare.
- **Pull `main` before starting anything new**, and before opening a PR.
- A PR touching a shared file needs **both** other members to approve.

---

## 7. Presentation mapping (Part 2)

Every member presents their own slice. Suggested 12-minute split:

| Section | Who | Minutes |
|---|---|---|
| Title, problem, objectives, target users | Member 2 | 1.5 |
| Architecture & database schema | Member 1 | 1.5 |
| Demo: register, login, role-restricted access | Member 1 | 2 |
| Demo: catalogue CRUD, filtering, reviews | Member 2 | 2 |
| Demo: cart → checkout → order, dashboard charts | Member 3 | 2 |
| Validation & error handling example | Member 3 | 0.5 |
| Challenges, contributions, future work, conclusion | All three | 1.5 |
| Q&A | All three | 2–3 |

Each member must be able to answer questions about their own slice: what it does, how the
data flows, and why it is built the way it is.

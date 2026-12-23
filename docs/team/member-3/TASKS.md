# Member 3 — Cart, Orders & Dashboards

**Primary rubric target:** Part 1 — Dashboard & React API Integration (**15 marks**)
**Secondary:** shares Validation & Error Handling (10 marks)

You own the money. Checkout is the only operation in the project that must be atomic, and
the dashboard is the only place the brief explicitly requires a **visual element**.

---

## Files you own

```
backend/PerfumeStore.Api/Features/
├── Cart/CartController.cs
├── Wishlist/WishlistController.cs
├── Orders/
│   ├── OrderDtos.cs
│   ├── OrderService.cs          # checkout + status transitions (unit tested)
│   └── OrdersController.cs
└── Dashboard/
    ├── DashboardDtos.cs
    └── DashboardController.cs

frontend/src/features/
├── cart/                        # CartPage, CartDrawer, CheckoutPage
├── orders/                      # OrderHistoryPage, OrderDetailPage, admin/OrdersAdmin
└── dashboard/                   # CustomerDashboard, AdminDashboard, charts/
```

---

## Tasks

### Phase 1 — Cart & Wishlist API ✅ complete

- [x] `GET /api/cart` — returns items, total quantity, subtotal
- [x] `POST /api/cart/items` — adding an existing perfume **increments** quantity rather
      than violating the unique `(UserId, PerfumeId)` index
- [x] `PUT /api/cart/items/{id}` and `DELETE /api/cart/items/{id}` — ownership enforced,
      **403** if the item belongs to someone else
- [x] `DELETE /api/cart` — clear
- [x] Stock checked on every add and update
- [x] `GET/POST/DELETE /api/wishlist` — **409** on duplicates

### Phase 1 — Orders API ✅ complete

- [x] `POST /api/orders` — **transactional checkout**: re-validates every line against live
      stock, decrements stock, snapshots `UnitPrice`, clears the cart, commits as one unit
- [x] `GET /api/orders` — the caller's own orders
- [x] `GET /api/orders/{id}` — owner or Admin, **403** otherwise
- [x] `GET /api/orders/all` — Admin only, filterable by status, paginated
- [x] `PUT /api/orders/{id}/status` — Admin only, forward-only state machine
      (Pending → Paid → Shipped → Delivered; Cancelled from Pending or Paid)
- [x] Cancelling an order **returns stock** to the catalogue
- [x] Shipping: flat 15 below 300, free at or above

### Phase 1 — Dashboard API ✅ complete

- [x] `GET /api/dashboard/customer` — totals, spend-by-month, 5 recent orders
- [x] `GET /api/dashboard/admin` — revenue this month and all-time, order counts, customers,
      revenue by month, orders by status, top 5 sellers, low stock
- [x] All aggregates computed in SQL via `GroupBy` projections — no loading entities into
      memory to sum them
- [x] Sparse months padded to a dense 6-month series so the chart x-axis never skips a month
- [x] Every `OrderStatus` returned even at zero, so the donut legend stays stable

### Phase 3 — Cart & Checkout UI

- [x] `CartDrawer` in the navbar with a live item count
- [x] `CartPage` — quantity steppers, line totals, remove, subtotal, shipping, total
- [x] Disable the quantity stepper at `StockQty`, with the reason shown
- [x] `CheckoutPage` — shipping address form (`zod`, 10–500 chars), order summary,
      place-order button with a pending state that cannot be double-submitted
- [x] On success → redirect to the order detail page
- [x] `OrderHistoryPage` and `OrderDetailPage` with a status timeline
- [x] `WishlistPage` with move-to-cart

### Phase 4 — Dashboards (**the 15 marks**)

- [x] `CustomerDashboard`: 4 stat tiles + spend-over-6-months **line chart** + recent orders
- [x] `AdminDashboard`:
  - [x] Stat tiles — revenue this month, all-time, total orders, customers
  - [x] **Revenue by month** — bar chart
  - [x] **Orders by status** — donut chart
  - [x] **Top 5 sellers** — horizontal bar chart
  - [x] **Low stock** — table, highlighting anything under 10
- [x] Admin → Orders: table, status filter, status-change dropdown honouring the state machine
- [x] Recharts with [data visualisation colour guidance](https://analysisfunction.civilservice.gov.uk/policy-store/data-visualisation-colours-in-charts/):
      single-colour series, stable status colours and text equivalents.
- [x] Every chart needs an empty state — never render an axis with no series

### Phase 5 — Tests

- [x] xUnit on `OrderService` against an EF Core context using SQLite in memory:
  - [x] subtotal and shipping are calculated correctly either side of the 300 threshold
  - [x] stock is decremented by exactly the ordered quantity
  - [x] checkout with quantity > stock throws and writes **nothing**
  - [x] cancelling restores stock
  - [x] an invalid transition (Delivered → Pending) is rejected

## Run this slice

From the repository root, run `dotnet run --project backend/PerfumeStore.Api --launch-profile http`.
In a second terminal, run `npm ci` and `npm run dev` from `frontend/`.
Open <http://localhost:5173> and sign in with a seeded account from the root README.
The default API URL is `http://localhost:5282/api`; set `VITE_API_URL` to override it.
Run `dotnet test backend/PerfumeStore.slnx` from the root and `npm run build` from `frontend/`.

---

## Demo script (Part 2)

1. As a customer, add two perfumes to the cart. Show the navbar count update.
2. Change a quantity → show the subtotal and shipping recalculate, and that crossing 300
   makes shipping free.
3. **Validation:** try to order more than the stock on hand → the error names the exact
   number remaining. Say that this is checked **again** at checkout, because stock can sell
   out between adding to the cart and paying.
   *Pick a perfume whose stock is under 50 and ask for stock+2.* Asking for 99 trips the
   `[Range(1, 50)]` annotation first and you get "Quantity must be between 1 and 50"
   instead of the stock message — correct behaviour, wrong sentence for this demo.
4. Check out with a 3-character address → inline error. Fix it and place the order.
5. Show the order detail page and order number.
6. **Open the database** (or `GET /api/orders/{id}`) and show the row was persisted — the
   brief asks explicitly for evidence that records are stored through the API.
7. Show the perfume's stock has dropped by the quantity ordered.
8. Switch to admin → Dashboard. Walk through all four charts.
9. Admin → Orders: advance the order Pending → Paid → Shipped. Try Shipped → Pending and
   show it is rejected.
10. Cancel a Paid order → show stock returning to the catalogue.

**Be ready to answer:** Why snapshot `UnitPrice` instead of joining to `Perfume.Price`?
*(a later price change would silently rewrite every past order's total)* What happens if the
server dies mid-checkout? *(the transaction rolls back — stock is never decremented without
a matching order)* Why is the cart server-side rather than in `localStorage`? *(it survives
device changes, and it gives stock validation a single authoritative place to run)*

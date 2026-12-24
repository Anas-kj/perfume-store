# Member 3 — Cart, orders and dashboards

You built the part that handles money and stock, and the charts. This matches **Dashboard & React
API Integration (15 marks)**, and part of Validation & Error Handling (10 marks, shared).

## Your pages

| Page | Address | File in `frontend/src/` | API it uses |
|---|---|---|---|
| Cart drawer | bag icon in the header | `features/cart/CartDrawer.tsx` | `GET /cart` |
| Cart | `/cart` | `features/cart/CartPage.tsx` | `PUT`, `DELETE /cart/items/{id}`, `DELETE /cart` |
| Checkout | `/checkout` | `features/cart/CheckoutPage.tsx` | `POST /orders` |
| Wishlist | `/account/wishlist` | `features/cart/WishlistPage.tsx` | `GET`, `DELETE /wishlist`, `POST /cart/from-wishlist/{id}` |
| Customer dashboard | `/account` | `features/dashboard/CustomerDashboard.tsx` | `GET /dashboard/customer` |
| Order history | `/account/orders` | `features/orders/OrderHistoryPage.tsx` | `GET /orders` |
| Order details | `/account/orders/:id`, `/admin/orders/:id` | `features/orders/OrderDetailPage.tsx` | `GET /orders/{id}` |
| Admin dashboard | `/admin` | `features/dashboard/AdminDashboard.tsx` | `GET /dashboard/admin` |
| Admin orders | `/admin/orders` | `features/orders/OrdersAdmin.tsx` | `GET /orders/all`, `PUT /orders/{id}/status` |

## What to read, in this order

**Backend** (`backend/PerfumeStore.Api/`)

1. `Features/Orders/OrderService.cs` — the most important file of your part: checkout and
   status changes.
2. `Data/StockTransaction.cs` — makes stock operations run one at a time.
3. `Features/Cart/CartController.cs` — look at `AddToCartAsync` and `EnsureStock`.
4. `Features/Orders/OrdersController.cs` — who may see which order.
5. `Features/Dashboard/DashboardController.cs` — totals calculated by the database.

**Frontend** (`frontend/src/`)

1. `features/cart/api.ts` — every cart and wishlist request.
2. `features/cart/CheckoutPage.tsx` — address form and order button.
3. `features/orders/status.ts` — allowed next statuses and their colours.
4. `features/dashboard/Charts.tsx` — the Recharts charts.

## How checkout works

Everything happens in one transaction in `OrderService.CheckoutAsync`: all of it is saved, or
nothing is.

1. Check the address (10 to 500 characters).
2. Load the cart and refuse it if it is empty or contains a removed perfume.
3. Check the stock again, because someone may have bought it in the meantime.
4. Calculate the subtotal and delivery: RM 15, free from RM 300.
5. Create the order and copy each price into it.
6. Reduce the stock, empty the cart and save.

Order statuses only move forward:

```
Pending → Paid → Shipped → Delivered
   └────────┴──→ Cancelled (stock is returned)
```

## Slides to make

1. **Buying a perfume** — screenshots of the cart, checkout and order page.
2. **Checkout** — the six steps above, with "all or nothing" as the key message.
3. **Order statuses** — the diagram above.
4. **Dashboards** — screenshots of both. Admin: revenue bars, status donut, top five bars and the
   low-stock table. Customer: spending line.
5. **Testing** — tools and numbers from [TESTING.md](../TESTING.md).

## Demo script

1. As Omar, add one *Gypsy Water* (RM 195). The number on the bag goes up.
2. In the cart, raise it to 2. The total passes RM 300 and delivery becomes free.
3. **Validation:** open *Jubilation 25* (4 in stock), raise the quantity to 4 and add it. Press
   **Add to cart** again: "Only 4 of Jubilation 25 left in stock." Then remove it from the cart.
4. At checkout, type `abc` as the address to show the error. Correct it and place the order.
5. Show the order page and its number, then the lower stock (20 left) in the admin perfume list.
6. As admin, walk through the dashboard.
7. In **Orders**, move the new order to Paid. Point out that only allowed steps are offered.
8. Cancel it and show that the stock is back to 22.

## Questions you may get

- **Two customers buy the last bottle at the same moment. What happens?** Checkouts run one at a
  time, so the first succeeds and the second is told it is out of stock. A test sends both
  together.
- **What if the server stops during checkout?** The transaction is undone. Stock never drops
  without an order.
- **Why copy the price into the order?** So a later price change does not alter past orders.
- **Why keep the cart on the server?** It follows the customer to any device, and stock is checked
  in one place.
- **Who calculates the dashboard numbers?** The database, with `GroupBy` and `Sum`. The server only
  fills in empty months so the chart always shows six.
- **Do unpaid or cancelled orders count as revenue?** No. Only paid, shipped and delivered orders do.
- **Is payment real?** No. An admin marks the order as paid. A payment service is future work.

## Your tests

`OrderServiceTests.cs` (8), `Api/CartOrdersAndDashboardTests.cs` (8) and
`e2e/member-3-orders.spec.ts` (4).

```bash
cd backend && dotnet test PerfumeStore.slnx --filter "OrderServiceTests|CartOrdersAndDashboardTests"
cd frontend && npx playwright test member-3 --headed
```

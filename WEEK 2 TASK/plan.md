# PaperPop — Week 2 Planning Document (`plan.md`)

> **Status:** Planning Complete (No application code written yet)
> **Currency:** Indian Rupees (`₹`) — all prices are GST-inclusive
> **Payment Method (MVP):** Cash on Delivery (`COD`)
> **Database:** Database-agnostic for now (to be selected in Week 3)
> **Aligned With:** `project-brief.md` and `.agents/rules/paperpop.md`

---

## 1. Project Overview

**PaperPop** is a beginner-friendly full-stack stationery e-commerce website designed for **students, teachers, and office workers**.

### Existing Week 1 Foundation
- **Frontend (`client/`):** React 19 + Vite 8
- **Backend (`server/`):** Express 5 + CORS + `dotenv` (`PORT=5000`)
- **Existing Endpoint:** `GET /api/health` returning server status JSON
- **Project Rules (`.agents/rules/paperpop.md`):**
  - Work in small, manageable, testable steps.
  - Follow REST API naming conventions and proper HTTP methods (`GET`, `POST`, `PATCH`, `DELETE`).
  - Validate all incoming data with **Zod** and return clear error messages.
  - Keep secrets (`JWT_SECRET`, database credentials) in `.env` (excluded from Git) and document required variable names in `.env.example`.

---

## 2. Scope: MVP vs. Stretch Features

Every feature is explicitly tagged as **MVP** (build first) or **Stretch** (future enhancement).

| Feature | Classification | Notes |
|---|---|---|
| Home page with banner, categories & featured products | **MVP** | Public page (`/`) |
| Product listing, category filter, search & sorting | **MVP** | Public page (`/products`) via `GET /api/products` |
| Product details with stock status & quantity picker | **MVP** | Public page (`/products/:id`) |
| User Register & Login (JWT in `HttpOnly` cookie, 7 days) | **MVP** | `JWT_SECRET` in `.env`; no tokens in `localStorage` |
| Logout (clears authentication cookie) | **MVP** | `POST /api/auth/logout` |
| Guest redirect to `/login` + return to Product Detail after auth | **MVP** | No guest cart stored in MVP |
| Shopping Cart (view, add, update qty, remove) | **MVP** | Logged-in users only |
| Live pricing in Cart (`Product.priceInr`) | **MVP** | Always reflects latest product price |
| Soft-delete protection (`Product.isActive`) | **MVP** | Preserves Order History; blocks inactive/out-of-stock checkout |
| Checkout & Place Order (Cash on Delivery, Free `₹0` shipping) | **MVP** | Server calculates total; GST-inclusive |
| Atomic stock check, deduction & cart clearing (single transaction) | **MVP** | Prevents negative stock and partial orders |
| Double-click duplicate order protection (UI disable + cart clear) | **MVP** | `"Placing order..."` state + `400` if cart already empty |
| Order History page (past orders & status) | **MVP** | Logged-in users only; keeps `priceAtPurchase` |
| Cancel own `Placed` order with atomic stock restore | **MVP** | `PATCH /api/orders/:id/cancel` |
| Zod input validation & consistent error responses | **MVP** | Applied to all API routes |
| Wishlist / Favourites | **Stretch** | Explicitly deferred from MVP |
| Guest cart merging using `localStorage` | **Stretch** | Merge browser cart into DB after login/register |
| Threshold-based shipping fee (e.g., free over `₹499`) | **Stretch** | MVP uses free shipping (`₹0`) for all orders |
| Idempotency keys for Checkout requests | **Stretch** | Extra protection against simultaneous retries |
| Online payment gateway (UPI / Card / Razorpay) | **Stretch** | MVP uses Cash on Delivery only |
| Admin dashboard (add/edit/deactivate products, update order status) | **Stretch** | Sample products can be seeded directly in Week 3 |
| Product reviews & ratings | **Stretch** | Not needed for core shopping flow |
| Forgot / reset password & email notifications | **Stretch** | Requires email provider setup |
| Temporary stock reservation timer on Add to Cart | **Stretch** | MVP checks stock atomically at order placement |

---

## 3. All 8 Required Pages & User Flow

### Page Map

| # | Page | Planned Route | Access | Classification | Main Purpose |
|---|---|---|---|---|---|
| 1 | **Home** | `/` | Public | **MVP** | Hero banner, category shortcuts, featured stationery items |
| 2 | **Product List** | `/products` | Public | **MVP** | Search, category filter, sort, browse all active products |
| 3 | **Product Detail** | `/products/:id` | Public* | **MVP** | Full info, price in `₹`, stock status, qty picker, **Add to Cart** (*redirects guests to `/login`) |
| 4 | **Cart** | `/cart` | Logged-in only | **MVP** | View items at live `₹` prices, update qty, remove items, flag unavailable items |
| 5 | **Checkout** | `/checkout` | Logged-in only | **MVP** | Shipping form, order summary (`₹`, COD, Free shipping), **Place Order** |
| 6 | **Order History** | `/orders` | Logged-in only | **MVP** | Past orders with original prices, status, and **Cancel Order** (only while `Placed`) |
| 7 | **Login** | `/login` | Public (guests) | **MVP** | Sign in with email & password; redirects back to previous product page if applicable |
| 8 | **Register** | `/register` | Public (guests) | **MVP** | Create account; redirects back to previous product page if applicable |

### Core User Flow

1. `Home` → choose a category or search → `Product List` → `Product Detail`.
2. If **logged out** and user clicks **Add to Cart** → redirect to `/login` with a friendly message (*"Please log in to add items to your cart"*), remembering the product page URL.
3. After successful **Login** or **Register** → redirect back to that **Product Detail** page.
4. Logged-in user adds items → opens `Cart` (live `₹` prices; blocks Checkout if any item is inactive or out of stock).
5. User proceeds to `Checkout` → fills shipping address (Indian mobile + 6-digit PIN) → selects `Cash on Delivery` → clicks **Place Order** (button disables immediately with `"Placing order..."`).
6. Server executes one atomic transaction: verifies active + stock, creates `Order` + `OrderItem` (saving `priceAtPurchase`), deducts `Product.stockQty`, clears `CartItem`.
7. User views the receipt in `Order History` (and can cancel while `status` is `"Placed"`, which restores stock in a single transaction).

---

## 4. Low-Fidelity Wireframes (All 8 Pages)

*(Prices shown in Indian Rupees `₹`; all prices are GST-inclusive.)*

### Shared Layout (Navbar + Footer on Every Page)
```text
+-----------------------------------------------------------------------+
| [PaperPop Logo]   [ Search stationery... ]   Shop | Orders | Cart     |
|                                              [Login / Register]       |
|   (Logged-in right side:  Orders | Cart (2) | Hi, Name | Logout)      |
+-----------------------------------------------------------------------+
|                             PAGE CONTENT                              |
+-----------------------------------------------------------------------+
| PaperPop © 2027   |   Quick Links: Home, Shop, Cart, Orders           |
| All prices in INR (₹), GST-inclusive  |  Free Shipping (MVP)          |
+-----------------------------------------------------------------------+
```

### 1. Home (`/`) — **MVP**
```text
+-----------------------------------------------------------------------+
|  HERO BANNER                                                          |
|  "Everyday Stationery for Students, Teachers & Offices"               |
|  [ Shop All Products ]                                                |
+-----------------------------------------------------------------------+
|  SHOP BY CATEGORY                                                     |
|  [ Notebooks ]   [ Pens ]   [ Highlighters ]   [ Desk Supplies ]      |
+-----------------------------------------------------------------------+
|  FEATURED PRODUCTS (active products with isFeatured = true)           |
|  +-----------+   +-----------+   +-----------+   +-----------+        |
|  | [ Image ] |   | [ Image ] |   | [ Image ] |   | [ Image ] |        |
|  | Notebook  |   | Gel Pens  |   | Sticky    |   | Marker    |        |
|  | ₹120      |   | ₹85       |   | Notes ₹60 |   | Set ₹199  |        |
|  | [ View ]  |   | [ View ]  |   | [ View ]  |   | [ View ]  |        |
|  +-----------+   +-----------+   +-----------+   +-----------+        |
+-----------------------------------------------------------------------+
```

### 2. Product List (`/products`) — **MVP**
```text
+-----------------------------------------------------------------------+
|  All Stationery Products                       (Showing 12 items)     |
|  [ Search input ]   [ Category: All v ]   [ Sort: Price Low-High v ]  |
+-----------------------------------------------------------------------+
|  +-------------+   +-------------+   +-------------+                  |
|  |  [ Image ]  |   |  [ Image ]  |   |  [ Image ]  |                  |
|  |  Name       |   |  Name       |   |  Name       |                  |
|  |  Category   |   |  Category   |   |  Category   |                  |
|  |  ₹120       |   |  ₹85        |   |  ₹150       |                  |
|  |  [ Details ]|   |  [ Details ]|   |  [ Details ]|                  |
|  +-------------+   +-------------+   +-------------+                  |
|  (Only active products shown; friendly empty state if no matches)     |
+-----------------------------------------------------------------------+
```

### 3. Product Detail (`/products/:id`) — **MVP**
```text
+-----------------------------------------------------------------------+
|  <- Back to Products                                                  |
+-----------------------------------------------------------------------+
|  +------------------------+   Spiral Notebook A5                      |
|  |                        |   [ Notebooks ]                           |
|  |     [ Large Image ]    |   ₹120 (Inclusive of GST)                 |
|  |                        |   In Stock: 15  (or "Out of Stock")       |
|  +------------------------+   Short product description...            |
|                                                                       |
|                               Quantity: [ - ]  [ 1 ]  [ + ]           |
|                               [       Add to Cart       ]             |
|                               (Disabled if Out of Stock / Inactive)   |
|                               (Guest click -> redirect to /login)     |
+-----------------------------------------------------------------------+
```

### 4. Cart (`/cart`) — **MVP (Logged-in only)**
```text
+-----------------------------------------------------------------------+
|  Your Shopping Cart                          (Live prices in ₹)       |
+-------------------------------------------+---------------------------+
|  +-------------------------------------+  |  ORDER SUMMARY            |
|  | [Img] Spiral Notebook A5     ₹120   |  |  Items Subtotal:   ₹325   |
|  |       Qty: [-] [2] [+]     [Remove] |  |  Shipping:         ₹0     |
|  +-------------------------------------+  |  (Free Shipping)          |
|  +-------------------------------------+  |  -----------------------  |
|  | [Img] Gel Pen Set             ₹85   |  |  Total (GST incl.):₹325   |
|  |       Qty: [-] [1] [+]     [Remove] |  |                           |
|  +-------------------------------------+  |  [ Proceed to Checkout ]  |
|  (If an item is inactive or out of stock: |  (Disabled if any item    |
|   banner: "Unavailable — Remove item")    |   is unavailable)         |
|  (Empty state: "Your cart is empty" + [ Browse Products ])            |
+-------------------------------------------+---------------------------+
```

### 5. Checkout (`/checkout`) — **MVP (Logged-in only)**
```text
+-----------------------------------------------------------------------+
|  Checkout                                                             |
+-------------------------------------------+---------------------------+
|  SHIPPING DETAILS                         |  ORDER SUMMARY            |
|  Full Name:     [_______________________] |  Spiral Notebook x2  ₹240 |
|  Phone (10-dig):[_______________________] |  Gel Pen Set x1       ₹85 |
|  Street Address:[_______________________] |  Shipping (Free)       ₹0 |
|  City:          [_____________]           |  -----------------------  |
|  PIN (6-digit): [_____________]           |  Total (GST incl.):  ₹325 |
|                                           |                           |
|                                           |  Payment Method:          |
|                                           |  (x) Cash on Delivery     |
|                                           |                           |
|                                           |  [     Place Order     ]  |
|                                           |  (Disables immediately:   |
|                                           |   "Placing order...")     |
+-------------------------------------------+---------------------------+
```

### 6. Order History (`/orders`) — **MVP (Logged-in only)**
```text
+-----------------------------------------------------------------------+
|  My Order History                                                     |
+-----------------------------------------------------------------------+
|  +-----------------------------------------------------------------+  |
|  | Order #1002  |  02 Jan 2027  |  COD  |  Status: [ Placed ]      |  |
|  | Items: Spiral Notebook (x2 @ ₹120), Gel Pen Set (x1 @ ₹85)      |  |
|  | Shipping to: 123 College Rd, Chennai - 600001                   |  |
|  | Total (GST incl.): ₹325                      [ Cancel Order ]   |  |
|  +-----------------------------------------------------------------+  |
|  +-----------------------------------------------------------------+  |
|  | Order #1001  |  28 Dec 2026  |  COD  |  Status: [ Delivered ]   |  |
|  | Items: Classic Highlighter Pack (x1 @ ₹95)                      |  |
|  | Total (GST incl.): ₹95         (Cancel hidden once shipped/done)|  |
|  +-----------------------------------------------------------------+  |
|  (Empty state: "No orders yet" + [ Start Shopping ])                  |
+-----------------------------------------------------------------------+
```

### 7. Login (`/login`) — **MVP**
```text
+-----------------------------------------------------------------------+
|                       +-----------------------+                       |
|                       |     Welcome Back      |                       |
|                       |  (Optional info note: |                       |
|                       |   "Please log in to   |                       |
|                       |    add items to cart")|                       |
|                       |                       |                       |
|                       | Email                 |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | Password              |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | [       Login       ] |                       |
|                       | (Inline error box)    |                       |
|                       | New here? [ Register ]|                       |
|                       +-----------------------+                       |
+-----------------------------------------------------------------------+
```

### 8. Register (`/register`) — **MVP**
```text
+-----------------------------------------------------------------------+
|                       +-----------------------+                       |
|                       |  Create Your Account  |                       |
|                       |                       |                       |
|                       | Full Name             |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | Email                 |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | Password              |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | Confirm Password      |                       |
|                       | [___________________] |                       |
|                       |                       |                       |
|                       | [  Create Account   ] |                       |
|                       | (Inline error box)    |                       |
|                       | Have an account?[Login]                       |
|                       +-----------------------+                       |
+-----------------------------------------------------------------------+
```

### Mobile Responsiveness Notes
- Navbar collapses navigation links into a menu button (`☰`), keeping logo and Cart badge visible.
- Product grids drop from 3–4 columns to 1–2 columns on smaller screens.
- Cart and Checkout stack **Order Summary** below the item list / shipping form.

---

## 5. ERD-lite (5 Tables, Database-Agnostic)

Data types are intentionally generic (`ID`, `String`, `Text`, `Decimal`, `Integer`, `Boolean`, `DateTime`) so PaperPop can use PostgreSQL, MySQL, SQLite, or MongoDB in Week 3.

```mermaid
erDiagram
    User ||--o{ CartItem : "has"
    Product ||--o{ CartItem : "added to"
    User ||--o{ Order : "places"
    Order ||--|{ OrderItem : "contains"
    Product ||--o{ OrderItem : "ordered as"

    User {
        ID id PK
        String name
        String email UK
        String passwordHash
        DateTime createdAt
    }

    Product {
        ID id PK
        String name
        String category
        Text description
        Decimal priceInr
        String imageUrl
        Integer stockQty
        Boolean isFeatured
        Boolean isActive
        DateTime createdAt
    }

    CartItem {
        ID id PK
        ID userId FK
        ID productId FK
        Integer quantity
        DateTime addedAt
    }

    Order {
        ID id PK
        ID userId FK
        Decimal totalAmount
        String paymentMethod
        String status
        String shippingName
        String shippingPhone
        Text shippingAddress
        String shippingCity
        String shippingPostalCode
        DateTime createdAt
    }

    OrderItem {
        ID id PK
        ID orderId FK
        ID productId FK
        Integer quantity
        Decimal priceAtPurchase
    }
```

### Key Field Rules
- **`User.passwordHash`:** Stored only as a secure password hash — never plain text, never returned by any API.
- **`User.email`:** Unique (`UK`), stored lowercase so duplicate accounts cannot be created.
- **`Product.priceInr`:** GST-inclusive price in Indian Rupees (`₹`).
- **`Product.isActive`:** Boolean, defaults to `true`. Set to `false` to retire/hide a product without deleting it, keeping past `OrderItem` records intact.
- **`CartItem (userId + productId)`:** Unique combination — adding the same product again updates `quantity` instead of creating duplicate rows.
- **`Order.paymentMethod`:** Fixed to `"COD"` (Cash on Delivery) in MVP.
- **`Order.status`:** One of `"Placed"`, `"Shipped"`, `"Delivered"`, `"Cancelled"`.
- **`Order.totalAmount`:** Calculated on the server as the sum of `Product.priceInr × quantity` (shipping is `₹0`, GST is already included).
- **`OrderItem.priceAtPurchase`:** Snapshot of `Product.priceInr` at the moment the order is placed, so later price changes never alter past Order History.

### One-to-Many Relationships (Simple English)
1. **One `User` → Many `CartItem`s:** A logged-in customer can hold multiple different stationery items in their cart.
2. **One `Product` → Many `CartItem`s:** The same notebook or pen set can sit in many customers' carts at the same time.
3. **One `User` → Many `Order`s:** One customer can place multiple orders over time.
4. **One `Order` → Many `OrderItem`s:** One order can contain several different products.
5. **One `Product` → Many `OrderItem`s:** The same product can appear in many different customers' past orders.

---

## 6. REST API Plan

*(All protected routes authenticate using the `HttpOnly` JWT cookie sent automatically by the browser.)*

| HTTP Method | API Path | Login Required | Request Body | Expected Response |
|---|---|---|---|---|
| `GET` | `/api/health` *(existing)* | No | None | `200 OK` — Server status message confirming PaperPop API is running |
| **Authentication** | | | | |
| `POST` | `/api/auth/register` | No | `name`, `email`, `password`, `confirmPassword` | `201 Created` — Sets 7-day `HttpOnly` JWT cookie; returns user profile (`id`, `name`, `email`) — never `passwordHash` or token |
| `POST` | `/api/auth/login` | No | `email`, `password` | `200 OK` — Sets 7-day `HttpOnly` JWT cookie; returns user profile (`id`, `name`, `email`) |
| `GET` | `/api/auth/me` | Yes | None | `200 OK` — Returns currently logged-in user's basic profile (`id`, `name`, `email`) |
| `POST` | `/api/auth/logout` | Yes | None | `200 OK` — Clears the authentication cookie and returns confirmation message |
| **Products** | | | | |
| `GET` | `/api/products` *(List & Search)* | No | None *(query params: `search`, `category`, `sort`, `featured`)* | `200 OK` — Array of **active** (`isActive = true`) products with `id`, `name`, `category`, `priceInr`, `imageUrl`, `stockQty`, `isFeatured`, plus total count |
| `GET` | `/api/products/:id` *(Details)* | No | None | `200 OK` — Full details of one **active** product (including `description` and `stockQty`); `404` if missing or inactive |
| **Cart** | | | | |
| `GET` | `/api/cart` *(View)* | Yes | None | `200 OK` — Cart items with **live** `Product.priceInr` (`₹`), quantity, line subtotal, `cartTotal`, and an `isUnavailable` flag/warning for inactive or out-of-stock items |
| `POST` | `/api/cart` *(Add)* | Yes | `productId`, `quantity` | `201 Created` (or `200 OK` if quantity increased) — Adds active in-stock item (rejects inactive/out-of-stock items with `400`); returns updated cart summary |
| `PATCH` | `/api/cart/:itemId` *(Update Qty)* | Yes | `quantity` | `200 OK` — Updates quantity (checks ownership, active status, and `stockQty`) and returns recalculated `cartTotal` in `₹` |
| `DELETE` | `/api/cart/:itemId` *(Remove)* | Yes | None | `200 OK` — Removes item (checks ownership) and returns confirmation + updated `cartTotal` in `₹` |
| **Orders** | | | | |
| `GET` | `/api/orders/checkout` *(Checkout Summary)* | Yes | None | `200 OK` — Preview using live `Product.priceInr`, `shippingFee: 0`, `paymentMethod: "COD"`, and server-computed `totalAmount` in `₹` (`400` if cart is empty or contains unavailable items) |
| `POST` | `/api/orders` *(Place Order)* | Yes | `shippingName`, `shippingPhone`, `shippingAddress`, `shippingCity`, `shippingPostalCode`, `paymentMethod` (`"COD"`) | `201 Created` — Runs single atomic DB transaction (check cart non-empty, active, and `stockQty >= quantity`; deduct stock; create `Order` + `OrderItem` with `priceAtPurchase`; clear `CartItem`). Returns order receipt in `₹` |
| `GET` | `/api/orders` *(Order History)* | Yes | None | `200 OK` — Logged-in user's past orders (newest first) with `status`, `paymentMethod`, shipping info, items with `priceAtPurchase`, and `totalAmount` in `₹` |
| `GET` | `/api/orders/:id` *(Single Order)* | Yes | None | `200 OK` — Full details of one past order owned by the user (inactive products still display cleanly) |
| `PATCH` | `/api/orders/:id/cancel` *(Cancel Order)* | Yes | None | `200 OK` — Runs single atomic DB transaction (verify owner & `status === "Placed"`, set status to `"Cancelled"`, restore `Product.stockQty`). Returns updated order |

> **Server Trust Rule:** Never accept `priceInr`, `totalAmount`, or `userId` from the frontend request body. The server derives `userId` from the verified `HttpOnly` JWT cookie and calculates all `₹` amounts from the database.

---

## 7. Zod Validation Rules (Plain English)

| API / Action | Fields Validated | Validation Rules |
|---|---|---|
| **Register** | `name`, `email`, `password`, `confirmPassword` | `name`: required, trimmed, 2–60 chars. `email`: required, valid email format, lowercase. `password`: required, min 6 chars. `confirmPassword`: must exactly match `password`. |
| **Login** | `email`, `password` | `email`: required, valid email format. `password`: required, non-empty string. |
| **Product List / Search** | Query params: `search`, `category`, `sort`, `featured` | `search`: optional text, max 50 chars. `category`: optional known category (*Notebooks*, *Pens*, *Highlighters*, *Desk Supplies*). `sort`: optional enum (`price_asc`, `price_desc`, `newest`). `featured`: optional boolean flag. |
| **Product / Order / Cart ID params** | `:id`, `:itemId` | Required, valid non-empty ID format. |
| **Add to Cart** | `productId`, `quantity` | `productId`: required valid ID. `quantity`: integer, min `1`, max `20`, must not exceed available `stockQty`; product must have `isActive = true`. |
| **Update Cart Quantity** | `:itemId`, `quantity` | `quantity`: integer, min `1`, max `20`, must not exceed `stockQty`. Use `DELETE /api/cart/:itemId` to remove an item completely. |
| **Place Order (Checkout)** | `shippingName`, `shippingPhone`, `shippingAddress`, `shippingCity`, `shippingPostalCode`, `paymentMethod` | `shippingName`: 2–60 chars. `shippingPhone`: valid 10-digit Indian mobile number. `shippingAddress`: 10–200 chars. `shippingCity`: 2–50 chars. `shippingPostalCode`: valid 6-digit Indian PIN code. `paymentMethod`: must strictly be `"COD"`. |
| **Cancel Order** | `:id` | Valid ID; order must belong to logged-in user and have current `status === "Placed"`. |

---

## 8. HTTP Status Codes & Error Response Format

### HTTP Status Codes

| Status Code | Meaning | When PaperPop Uses It |
|---|---|---|
| `200 OK` | Success | Browsing products, login, logout, viewing/updating/removing cart, viewing or cancelling orders |
| `201 Created` | Resource created | Registering a user, adding a new item to cart, placing a new order |
| `400 Bad Request` | Invalid input or business rule failure | Zod validation errors, empty cart (including double-click retry), inactive/out-of-stock item, cancelling a `Shipped`/`Delivered`/`Cancelled` order |
| `401 Unauthorized` | Not logged in / invalid credentials | Wrong email/password, missing/expired auth cookie on Cart, Checkout, or Orders |
| `403 Forbidden` | Logged in, not permitted | Trying to edit/delete another user's `CartItem`, or view/cancel another user's `Order` |
| `404 Not Found` | Resource missing | Product not found/inactive, cart item missing, or order not found |
| `409 Conflict` | Conflict with current state | Registering with an email that already exists (or optional stock conflict if chosen) |
| `500 Internal Server Error` | Unexpected server error | Database failure or unexpected exception (friendly generic message only — no stack traces) |

### Consistent Error Response Shapes (Plain English)
- **Validation Error (`400`):** Contains `status: "error"`, a short summary `message` (e.g., `"Please fix the highlighted fields"`), and an `errors` list pairing each `field` name with a clear message (e.g., `shippingPostalCode`: `"Enter a valid 6-digit PIN code"`).
- **Auth Error (`401`):** Contains `status: "error"` and a friendly `message` (e.g., `"Please log in to add items to your cart"` or `"Invalid email or password"`).
- **Forbidden / Not Found / Conflict / Server Error (`403`, `404`, `409`, `500`):** Contains `status: "error"` and one clear `message` (e.g., `"Product not found"`, `"An account with this email already exists"`, `"This order can no longer be cancelled"`, or `"Something went wrong. Please try again."`).

---

## 9. Key Architectural Decisions (Grill-Me Summary)

| # | Decision Topic | Final MVP Decision | Stretch Follow-up |
|---|---|---|---|
| 1 | **Stock going negative** | Atomic stock check + deduction inside a single DB transaction during `POST /api/orders`; rolls back safely with friendly error if insufficient stock | Temporary stock reservation timer on Add to Cart |
| 2 | **Product price changes** | Cart always displays live `Product.priceInr`; Checkout computes total on server from live price and snapshots it in `OrderItem.priceAtPurchase` | Warn user if price changed mid-checkout |
| 3 | **Guest vs. logged-in cart** | Redirect guest clicking Add to Cart to `/login` with friendly message; return to that Product Detail page after Login or Register; no guest cart stored | `localStorage` guest cart merging on login |
| 4 | **Discontinued / deleted products** | Add `isActive` (Boolean, default `true`) to `Product`; never hard-delete ordered products; hide inactive items; block Checkout with `"Unavailable — Remove item"` if present in cart | Admin panel UI to toggle `isActive` |
| 5 | **Auth session storage** | JWT stored inside an `HttpOnly` Cookie (7-day expiry), `JWT_SECRET` in `.env`, cleared on logout; never stored in `localStorage` | Refresh token rotation |
| 6 | **Order cancellation** | Logged-in user can cancel own order **only** while `status === "Placed"` via `PATCH /api/orders/:id/cancel`; single transaction marks `"Cancelled"` and restores `Product.stockQty` | Cancellation reason tracking & refund flow (for online payments) |
| 7 | **Shipping fee & GST** | All prices GST-inclusive; Free shipping (`₹0`) for all orders; `Order.totalAmount` = server sum of `Product.priceInr × quantity` | Threshold-based shipping (e.g., free over `₹499`) |
| 8 | **Duplicate orders (double-click)** | Frontend disables **Place Order** immediately (`"Placing order..."`); backend executes order creation, stock deduction & cart clearing in one transaction so a retry sees an empty cart and returns `400 Bad Request` | Idempotency key stored on `Order` |

---

## 10. Security & Environment Variable Plan

- **Required `.env` variables (to document as placeholders in `.env.example` in Week 3):**
  - `PORT` — server port (already documented: `5000`)
  - `JWT_SECRET` — secret key used to sign/verify authentication cookies
  - `CLIENT_URL` — allowed frontend origin for CORS with `credentials: true`
  - `DATABASE_URL` — database connection string (once database is chosen)
  - `NODE_ENV` — `development` / `production` (controls `Secure` cookie flag)
- **Rules to follow:**
  - Keep `.env` out of Git (verify `.gitignore`).
  - Hash passwords before saving to `User.passwordHash`.
  - Never expose `passwordHash`, `JWT_SECRET`, or raw stack traces in API responses.
  - Validate every incoming body, query, and param with Zod.
  - Always check ownership (`userId`) on Cart and Order endpoints.

---

## 11. Suggested Week 3+ Build Order (Small, Testable Steps)

1. **Choose database** (e.g., PostgreSQL/Supabase, SQLite, or MongoDB) and update `.env.example`.
2. **Create schema & seed sample stationery products** (at least 10–12 items across *Notebooks*, *Pens*, *Highlighters*, *Desk Supplies*, with Indian Rupee `₹` prices).
3. **Build Products API** (`GET /api/products`, `GET /api/products/:id`) + **Home, Product List, Product Detail UI**.
4. **Build Auth API** (Register, Login, `/me`, Logout with `HttpOnly` JWT cookie) + **Login & Register pages** with return-to-product redirect.
5. **Build Cart API** (protected, live pricing, unavailable item checks) + **Cart page**.
6. **Build Orders API** (Checkout preview, atomic Place Order, Order History, atomic Cancel Order) + **Checkout & Order History pages**.
7. **End-to-end testing checklist:** Guest redirect, double-click Place Order, insufficient stock rollback, price change after order, inactive product in cart, cancel `Placed` order stock restore, cancel blocked after `Shipped`, cross-user `403` check.

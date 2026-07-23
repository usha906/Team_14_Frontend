# QuickCart Frontend — Module 1: Setup + Authentication

React (Vite) frontend for the QuickCart multi-vendor grocery delivery
platform, built to match your existing Spring Boot backend contract
exactly (same DTO field names, same `/api/...` routes, same
`ApiResponse<T>` envelope).

## What's in this module

- Project scaffold (Vite + React Router + Axios)
- Design tokens (`src/styles/tokens.css`) — forest green / cream palette,
  Fraunces + Manrope type
- `axiosClient` with JWT attach + silent refresh-token retry on 401
- `AuthContext` — login / register / logout / role helpers, persisted to
  `localStorage`
- `ProtectedRoute` — role-gated routing (`ADMIN` / `VENDOR` / `CUSTOMER`)
- Pages: Landing (with live categories from `/api/categories`), Login,
  Register (role toggle with conditional vendor fields), Forgot Password
- Placeholder routes for `/products`, `/vendor`, `/admin`, `/account` —
  wired up but not yet built (next modules)

## Matches these backend endpoints

```
POST /api/auth/register        RegisterRequest -> ApiResponse<UserResponse>
POST /api/auth/login           LoginRequest    -> ApiResponse<JwtResponse>
POST /api/auth/refresh         { refreshToken } -> ApiResponse<JwtResponse>
POST /api/auth/forgot-password { email }
POST /api/auth/reset-password  ResetPasswordRequest
GET  /api/categories           (public)        -> ApiResponse<List<CategoryResponse>>
```

## Run it

```bash
npm install
npm run dev
```

The Vite dev server runs on `http://localhost:5173` and proxies `/api/*`
requests to `http://localhost:8080` (your Spring Boot app). Start the
backend first, then run `npm run dev`.

If your backend runs on a different port, edit the proxy target in
`vite.config.js`.

## Folder structure

```
src/
  api/            axios instance + one file per controller (authApi, categoryApi, ...)
  context/        AuthContext (JWT session state)
  routes/         ProtectedRoute
  components/     Navbar, Footer, Logo (shared across all pages)
  pages/
    LandingPage.jsx
    ComingSoon.jsx          (placeholder for not-yet-built modules)
    auth/
      Login.jsx
      Register.jsx
      ForgotPassword.jsx
  styles/tokens.css   design tokens + base styles
```

## Module 2 — Customer (added)

Pages: `/products` (catalog with search, category filter, price range,
sort, pagination), `/products/:id` (details, gallery, reviews summary),
`/cart`, `/checkout`, `/orders` + `/orders/:id` (tracking stepper),
`/wishlist`, `/account` (profile + saved addresses).

**Wired to your real backend:**
```
GET /api/products            (browse, paginated + sorted)
GET /api/products/search     (keyword search)
GET /api/products/filter     (category/price/keyword combined)
GET /api/products/:id        (product details)
GET /api/categories          (filter sidebar)
```

**Running on local state for now** (Cart, Wishlist, Checkout, Orders) —
your uploaded backend modules don't yet expose customer-facing
`Cart`/`Order` controllers (only `VendorOrderController` exists on the
vendor side, and `WishlistItem`/`Address` have entities but no
controller). Everything is isolated behind `CartContext`,
`WishlistContext`, and `OrdersContext` in `src/context/` — once you add
`POST /api/cart`, `POST /api/orders`, etc., only those three files need
to change; no page component does.

## Next modules (say "next module" to continue)

- **Module 3 — Vendor:** dashboard, product CRUD + image upload,
  inventory/low-stock, order accept/reject/status, profile
- **Module 4 — Admin:** dashboard stats, vendor approvals, user
  management, category CRUD

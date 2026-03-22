# Karkhana.shop System Documentation

## 1. Purpose

Karkhana.shop is a multi-tenant business management platform for factories, shops, and showrooms. The application is split into:

- A React + Vite client in `client/`
- An Express + MongoDB server in `server/`
- Shared validation/constants helpers in `shared/`

The platform supports:

- User authentication and account recovery
- Company onboarding and multi-company access
- Role-based access control
- Worker management and attendance
- Product, inventory, customer, and sales workflows
- Salary calculation and payment tracking
- Reporting, subscriptions, and admin operations

## 2. Repository Layout

```text
.
|-- client/                 React application
|-- server/                 Express API and business logic
|-- shared/                 Shared constants/types/validations
|-- docs/                   Project documentation
|-- docker-compose.yml      Local container orchestration entrypoint
|-- package.json            Root workspace scripts
```

## 3. High-Level Architecture

### 3.1 Runtime Flow

1. The client loads in the browser and bootstraps React Router, React Query, and toast notifications from `client/src/main.jsx`.
2. `client/src/App.jsx` defines the public, authenticated dashboard, and admin route trees.
3. The client calls the API through a shared Axios instance in `client/src/lib/api.js`.
4. The server starts from `server/src/server.js`, loads environment variables, initializes MongoDB, and exposes the Express app from `server/src/app.js`.
5. Express routes forward requests to controllers, which use Mongoose models and utility/services modules to perform business logic.

### 3.2 Main Architectural Decisions

- Multi-tenant design: most business data is scoped to a company.
- JWT authentication: API access is protected with bearer tokens.
- Role and permission layering:
  - Global user role checks via `authorize(...)`
  - Company membership checks via `checkCompanyAccess`
  - Fine-grained permission checks via `checkPermission(...)`
- Lazy-loaded frontend routes to reduce initial bundle size.
- Serverless-aware backend bootstrap for Vercel deployments.

## 4. Local Development

### 4.1 Root Scripts

From the repository root:

- `npm run client`: start the Vite client
- `npm run server`: start the Express server with Nodemon
- `npm run dev`: run client and server together
- `npm run build`: builds the client, then attempts a server build
- `npm run start`: starts the server

Note: the root `build:server` script points to `npm run build` inside `server/`, but `server/package.json` currently does not define a `build` script.

### 4.2 Client Scripts

From `client/`:

- `npm run dev`
- `npm run build`
- `npm run vercel-build`
- `npm run lint`
- `npm run preview`

### 4.3 Server Scripts

From `server/`:

- `npm start`
- `npm run dev`

## 5. Environment Variables

## 5.1 Server Variables

The backend references these environment variables:

- `PORT`: local server port, defaults to `5000`
- `NODE_ENV`: environment mode
- `MONGODB_URI`: MongoDB connection string
- `FRONTEND_URL`: allowed frontend origin and link base for emails
- `APP_NAME`: email sender/app branding
- `JWT_SECRET`: JWT signing secret
- `JWT_EXPIRE`: access token lifetime
- `JWT_REFRESH_SECRET`: refresh token secret
- `JWT_REFRESH_EXPIRE`: refresh token lifetime
- `REQUIRE_EMAIL_VERIFICATION`: controls verification gating
- `SMTP_HOST`
- `SMTP_PORT`
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_SECURE`
- `GMAIL_USER`
- `GMAIL_APP_PASSWORD`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- `SSLCOMMERZ_STORE_ID`
- `SSLCOMMERZ_STORE_PASSWORD`
- `SSLCOMMERZ_SANDBOX`
- `SSLCOMMERZ_SUCCESS_URL`
- `SSLCOMMERZ_FAIL_URL`
- `SSLCOMMERZ_CANCEL_URL`
- `SSLCOMMERZ_IPN_URL`
- `APP_URL`

### 5.2 Client Variables

The frontend currently uses:

- `VITE_API_URL`: base URL for the backend API

If `VITE_API_URL` is not set, the client falls back to `https://kharkhana-server.vercel.app/api`.

## 6. Server Documentation

### 6.1 Backend Entry Points

- `server/src/server.js`
  - Loads `.env`
  - Logs environment readiness
  - Connects to MongoDB
  - Starts an HTTP server locally
  - Exports a wrapped handler for Vercel

- `server/src/app.js`
  - Configures middleware
  - Mounts API routes
  - Serves static uploads
  - Serves the built client in production
  - Handles 404s and centralized errors

### 6.2 Middleware Stack

Configured globally in `server/src/app.js`:

- `helmet()` for security headers
- `cors(...)` with:
  - explicit `FRONTEND_URL`
  - localhost allowance
  - `karkhana*.vercel.app` allowance
  - credentials enabled
- `compression()` for response compression
- `morgan('dev')` for request logging
- `express.json()` and `express.urlencoded(...)`
- static uploads exposure at `/uploads`

Important middleware modules:

- `authMiddleware.js`
  - Reads bearer token or cookie token
  - Verifies JWT
  - Loads current user
  - Blocks inactive or missing users

- `roleMiddleware.js`
  - Verifies company membership
  - Attaches `req.companyUser` and `req.companyId`
  - Supports per-role and per-permission authorization

- `errorMiddleware.js`
  - Returns consistent error payloads
  - Includes stack traces only in development

- `uploadMiddleware.js`
  - Handles file upload workflows

- `validationMiddleware.js`
  - Supports request validation flows

### 6.3 API Base URLs

- Root: `/`
- Health check: `/api/health`
- API namespace: `/api/*`

### 6.4 API Modules

#### Auth: `/api/auth`

Purpose:

- Registration, login, account recovery, email verification, password setup, and session introspection

Endpoints:

- `POST /register`
- `POST /login`
- `POST /forgot-password`
- `PUT /reset-password/:token`
- `PUT /set-password/:token`
- `GET /verify-email/:token`
- `POST /resend-verification`
- `GET /me`
- `PUT /update-password`
- `POST /logout`

#### Companies: `/api/companies`

Purpose:

- Create and manage company records and dashboard-level company metrics

Endpoints:

- `POST /`
- `GET /`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`
- `GET /:id/stats`
- `GET /:id/users-count`

#### Users: `/api/users`

Purpose:

- Current user profile management and notification preferences

Endpoints:

- `GET /me`
- `PUT /me`
- `PUT /me/password`
- `GET /me/notifications`
- `PUT /me/notifications`
- `GET /companies`

#### Workers: `/api/workers`

Purpose:

- Worker lifecycle, invitations, attendance, and password setup completion

Endpoints:

- `POST /complete-registration/:token`
- `GET /attendance/today`
- `GET /attendance/monthly`
- `GET /check`
- `POST /`
- `POST /create-with-password-setup`
- `POST /invite`
- `GET /`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`

#### Products: `/api/products`

Purpose:

- Product catalog and stock updates

Endpoints:

- `POST /`
- `GET /`
- `GET /stock-value`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`
- `PUT /:id/inventory`

#### Inventory: `/api/inventory`

Purpose:

- Inventory history, stock alerts, and stock transfers

Endpoints:

- `GET /`
- `GET /alerts`
- `POST /transfer`

#### Customers: `/api/customers`

Purpose:

- Customer records and history

Endpoints:

- `POST /`
- `GET /`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`

#### Sales: `/api/sales`

Purpose:

- Order creation, memo generation, sales updates, and statistics

Endpoints:

- `POST /orders`
- `POST /memos`
- `GET /orders`
- `GET /orders/:id`
- `PUT /orders/:id`
- `POST /orders/:id/email`
- `GET /stats`
- `GET /sample`
- `GET /memos`
- `PUT /orders/:id/status`

#### Roles: `/api/roles`

Purpose:

- Company role definitions and permission matrices

Endpoints:

- `POST /`
- `GET /`
- `GET /:id`
- `PUT /:id`
- `DELETE /:id`

#### Salary: `/api/salary`

Purpose:

- Salary calculations, salary register management, and salary slip generation

Endpoints:

- `POST /calculate`
- `POST /calculate-all`
- `GET /`
- `PUT /:id/pay`
- `GET /:id/slip`

#### Reports: `/api/reports`

Purpose:

- Report generation and retrieval

Endpoints:

- `POST /generate`
- `GET /`
- `GET /:id`

#### Subscriptions: `/api/subscriptions`

Purpose:

- Company plan visibility and plan assignment

Endpoints:

- `GET /company/:companyId`
- `GET /plans`
- `PUT /company/:companyId`

#### Admin: `/api/admin`

Purpose:

- Platform-level stats, user oversight, and company oversight

Endpoints:

- `GET /stats`
- `GET /users`
- `PUT /users/:id/status`
- `GET /companies`
- `PUT /companies/:id/suspend`

#### Payments: `/api/payments`

Purpose:

- Payment intent creation, SSLCommerz initialization, verification, and transaction access

Endpoints:

- `POST /create-intent`
- `POST /sslcommerz-init`
- `POST /verify`
- `GET /transactions`

#### Navigation: `/api/navigation`

Purpose:

- Returns navigation data that can be filtered by user context

Endpoints:

- `GET /`

### 6.5 Authorization Model

The backend uses three layers of access control:

1. Authentication:
   - `protect` verifies the JWT and attaches the user.
2. Role checks:
   - `authorize('owner', 'manager', ...)` gates routes by global role.
3. Company-scoped permission checks:
   - `checkCompanyAccess` verifies membership in the selected company.
   - `checkPermission('workers.create')` verifies granular role permissions.

Observed role names in the route layer include:

- `admin`
- `owner`
- `manager`
- `group_leader`
- `sales_executive`
- `worker`

### 6.6 Main Data Models

Core Mongoose models defined in `server/src/models/`:

- `User`: platform user account
- `Admin`: admin profile data
- `Company`: tenant/company record
- `CompanyUser`: user-to-company membership mapping
- `Role`: company role and permission matrix
- `Worker`: worker record
- `Attendance`: worker attendance entries
- `Salary`: salary calculation and payment record
- `Product`: sellable/manufactured item
- `Category`: product grouping
- `Inventory`: inventory movement/history
- `Customer`: customer data
- `Order`: sales order
- `Memo`: sales memo/document
- `Report`: generated report metadata
- `Subscription`: company subscription state
- `Transaction`: payment transaction record
- `Group`: grouping entity used by workforce/business logic

### 6.7 Utilities and Services

Important server-side support modules:

- `config/database.js`: MongoDB connection management
- `config/auth.js`: token signing and verification helpers
- `config/cloudinary.js`: Cloudinary configuration
- `config/payments.js`: payment provider configuration
- `services/emailService.js`: production-oriented email sending
- `services/paymentService.js`: SSLCommerz integration logic
- `services/reportService.js`: report orchestration
- `utils/pdfGenerator.js`: PDF output generation
- `utils/barcodeGenerator.js`: barcode generation
- `utils/salaryCalculator.js`: salary computation helper
- `utils/validators.js`: shared validation helpers

### 6.8 Deployment Notes

- The backend is written to run both locally and on Vercel.
- In production, `server/src/app.js` can serve `client/dist` for SPA routing.
- `server/src/server.js` delays database initialization until first request in serverless mode.
- CORS is configured to allow localhost, the configured frontend URL, and matching Vercel deployments.

## 7. Client Documentation

### 7.1 Frontend Entry Points

- `client/src/main.jsx`
  - Mounts the React app
  - Wraps the app in:
    - `BrowserRouter`
    - `QueryClientProvider`
    - `ToastProvider`
    - `react-hot-toast` `Toaster`

- `client/src/App.jsx`
  - Wraps routes in:
    - `ThemeProvider`
    - `AuthProvider`
  - Defines the public, dashboard, and admin route trees
  - Uses `Suspense` and lazy imports for page-level splitting

### 7.2 Client Routing

#### Public Routes

- `/`
- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/complete-registration/:token`
- `/set-password`

#### Authenticated Dashboard Routes

- `/dashboard`
- `/dashboard/company-select`
- `/dashboard/profile`
- `/dashboard/workers`
- `/dashboard/workers/:id/attendance`
- `/dashboard/roles`
- `/dashboard/products`
- `/dashboard/products/:id`
- `/dashboard/inventory`
- `/dashboard/sales`
- `/dashboard/customers`
- `/dashboard/salary`
- `/dashboard/reports`
- `/dashboard/settings`

#### Admin Routes

- `/admin`
- `/admin/users`
- `/admin/companies`
- `/admin/settings`

#### Fallback

- `*` -> `PageNotFound`

### 7.3 Layout Strategy

- `MainLayout`: used by public pages
- `DashboardLayout`: used by authenticated user and admin areas
- `ProtectedRoute`: blocks unauthenticated access and enforces admin-only sections when required

### 7.4 State and Data Flow

The client mixes context-based app state with request-state management:

- `AuthContext`
  - Tracks the logged-in user
  - Restores `token`, `user`, and `currentCompany` from `localStorage`
  - Exposes login, register, logout, profile update, and company selection helpers
  - Auto-selects a company when a user belongs to exactly one company

- React Query
  - Used for server-state fetching and mutation flows
  - The shared `QueryClient` is created in `main.jsx`

- Toast system
  - Uses `react-hot-toast`
  - Wrapped with a custom `ToastProvider`

There is also a `client/src/store.js`, but the primary authentication and request patterns shown in the app flow are context- and service-driven.

### 7.5 API Access Layer

`client/src/lib/api.js` centralizes HTTP behavior:

- Base URL comes from `VITE_API_URL`
- JSON content type is set by default
- `Authorization: Bearer <token>` is attached when a token is present
- `401` responses clear local auth state and redirect to `/login`

### 7.6 Client Service Modules

Feature-facing service wrappers live in `client/src/services/`:

- `authService.js`
- `companyService.js`
- `navigationService.js`
- `productService.js`
- `reportService.js`
- `salaryService.js`
- `salesService.js`

These modules keep API paths out of UI components and make feature pages easier to maintain.

### 7.7 Main Feature Areas

Major UI feature groups under `client/src/components/` and `client/src/pages/`:

- `auth/`: login, registration, password reset, email verification
- `dashboard/`: overview, company selection, quick actions, stats
- `company/`: company setup, settings, profile
- `workers/`: worker list, forms, attendance sheet/calendar
- `roles/`: role management and permission matrix
- `products/`: product list, forms, barcode/presentation helpers
- `inventory/`: stock management, counting, transfer, alerts
- `sales/`: POS, orders, memos, dashboards
- `customers/`: customer CRUD and history
- `salary/`: salary calculator, register, slip, report
- `reports/`: daily/monthly/profit-loss/export
- `subscription/`: plans, billing history, payment methods
- `admin/`: system dashboard, users, companies, settings
- `layout/`, `shared/`, `ui/`: reusable scaffolding and design primitives

### 7.8 Build and Tooling

The client uses:

- React 19
- Vite 7
- React Router 7
- TanStack React Query 5
- Tailwind CSS 4
- Radix UI components
- React Hook Form + Zod
- Axios
- Recharts

`client/vite.config.js` adds:

- path aliases such as `@`, `@components`, `@pages`, `@utils`, `@hooks`, `@contexts`, and `@services`
- a dev proxy from `/api` to `https://kharkhana-server.vercel.app`
- manual chunk splitting for React, charts, UI libraries, and utilities

### 7.9 Authentication UX

The frontend authentication flow currently works like this:

1. On first load, `AuthContext` checks `localStorage` for `token` and `user`.
2. If present, it restores the session client-side.
3. Login stores the token and user payload, then redirects:
   - admins -> `/admin`
   - other users -> `/dashboard`
4. Company selection is stored in `localStorage` as `currentCompany`.
5. Any `401` from the API clears the session and redirects to `/login`.

## 8. Client-Server Integration

### 8.1 Communication Pattern

- The browser talks to the backend over JSON HTTP APIs.
- The client expects `/api/...` routes and uses bearer-token authentication.
- Password reset, email verification, and worker invitation flows depend on frontend URLs generated by the backend.

### 8.2 Multi-Tenant Assumptions

- Company-specific actions often require a company identifier in route params, query params, or request body.
- The backend validates company membership before permitting scoped operations.
- The frontend keeps the active company in local state and `localStorage`.

## 9. Known Implementation Notes

- `client/src/routes.jsx` is present but not currently part of the main routing entry flow; `client/src/App.jsx` is the active route definition file.
- The root build pipeline references a backend build step that is not defined in `server/package.json`.
- The client API fallback URL currently points to a hosted backend, which is convenient for production but can surprise local development if `VITE_API_URL` is not set.

## 10. Suggested Documentation Extensions

If you want this documentation to become even more complete, the next useful additions would be:

- request/response examples for each API module
- database schema field tables for every model
- screen-by-screen user documentation for the UI
- deployment runbooks for Vercel, MongoDB, email, and SSLCommerz
- sequence diagrams for login, worker invitation, sales, and reporting flows

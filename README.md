# Karkhana.shop

Karkhana.shop is a full-stack business management platform for factories, shops, showrooms, and small-to-medium operations. This codebase includes a React + Vite frontend, an Express + MongoDB backend, role-based access control, company switching, subscription handling, payroll, inventory, sales, reporting, and an admin control panel.

This README is written from the current codebase, not from a generic template.

## What The App Does

The application supports:

- user registration and login
- owner, manager, group leader, sales executive, worker, and admin roles
- multi-company access and company switching
- company creation with subscription plan selection
- worker onboarding, invitation, attendance, and payroll
- product catalog and inventory tracking
- sales orders, memos, and customer due management
- reporting and profit/loss views
- admin-only user and company management
- Vercel deployment with a GitHub Actions workflow

## User Roles In Code

The role hierarchy defined in `client/src/lib/roleUtils.js` is:

- `admin`
- `owner`
- `manager`
- `group_leader`
- `sales_executive`
- `worker`

Access is role-aware across navigation, worker management, salary access, company settings, and admin pages.

## Authentication And Access Flow

Based on `client/src/contexts/AuthContext.jsx`, `client/src/components/auth/ProtectedRoute.jsx`, and `server/src/routes/authRoutes.js`:

- users register with `POST /api/auth/register`
- users log in with `POST /api/auth/login`
- JWT/token data is stored in `localStorage`
- authenticated users are redirected by role
- `admin` users go to `/admin`
- non-admin users go to `/dashboard`
- protected pages redirect unauthenticated users to `/login`
- admin pages require `requireAdmin={true}`
- password recovery and password setup flows are implemented
- email verification and resend verification endpoints exist
- logout is handled with `POST /api/auth/logout`

## Frontend Page Routes

The route map below comes from `client/src/App.jsx`.

### Public Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/login` | User login |
| `/register` | User registration |
| `/forgot-password` | Request password reset |
| `/reset-password` | Reset password page |
| `/complete-registration/:token` | Worker invitation completion |
| `/set-password` | Password setup flow |
| `/payments/result` | Payment result page |

### Protected Dashboard Routes

| Route | Purpose |
| --- | --- |
| `/dashboard` | Main dashboard overview |
| `/dashboard/company-select` | Select or create a company |
| `/dashboard/profile` | User profile |
| `/dashboard/workers` | Worker management |
| `/dashboard/workers/:id/attendance` | Worker attendance details |
| `/dashboard/roles` | Role management |
| `/dashboard/products` | Product management |
| `/dashboard/products/:id` | Product detail page |
| `/dashboard/inventory` | Inventory management |
| `/dashboard/sales` | Sales and POS area |
| `/dashboard/customers` | Customer management |
| `/dashboard/salary` | Salary and payroll |
| `/dashboard/reports` | Business reports |
| `/dashboard/settings` | Company settings |

### Admin Routes

| Route | Purpose |
| --- | --- |
| `/admin` | Admin dashboard |
| `/admin/users` | User management |
| `/admin/companies` | Company management |
| `/admin/settings` | Admin settings |

### Fallback

| Route | Purpose |
| --- | --- |
| `*` | 404 page |

## Major Frontend Features

The frontend modules under `client/src/components` and `client/src/pages` show these feature areas:

### Authentication

- login
- registration
- forgot password
- reset password
- verify email
- protected routes
- password setup for invited workers

### Dashboard And Company Workspace

- dashboard overview
- company switcher
- quick actions
- recent activity
- stats cards
- profile management
- company creation and selection

### Worker Management

- worker list
- worker form
- attendance sheet
- attendance calendar
- per-worker attendance page
- invite/complete registration flow

### Roles And Permissions

- role management
- role creation and editing
- permission matrix
- role-based navigation and feature gating

### Products And Inventory

- product list
- product form
- product detail page
- barcode scanner
- stock management
- stock counting
- stock transfer
- stock alerts
- product presentation and collection views

### Sales And Customers

- POS system
- order list
- order details
- cart summary
- memo generator
- sales dashboard
- customer list
- customer form
- customer history
- due collection support from backend

### Salary And Payroll

- salary calculator
- salary report
- salary slip
- payment register

### Reports

- daily report
- monthly report
- profit/loss
- export options
- report generator

### Subscription And Billing

- subscription plans
- billing history
- payment methods
- payment result page

### Admin System

- admin dashboard
- admin user management
- admin company management
- admin settings
- system settings
- subscription plan administration

## Backend API Route Groups

The backend mounts these route groups in `server/src/app.js`.

| Base Path | Purpose |
| --- | --- |
| `/api/auth` | authentication, password reset, verification, profile session endpoints |
| `/api/companies` | company CRUD, stats, company user counts |
| `/api/users` | profile and notification settings |
| `/api/workers` | worker CRUD, invite flow, attendance, availability |
| `/api/products` | product CRUD, stock value, inventory updates |
| `/api/sales` | orders, memos, sales stats, email sending |
| `/api/customers` | customer CRUD, due history, due collection |
| `/api/inventory` | inventory history, alerts, stock transfer |
| `/api/roles` | role CRUD |
| `/api/salary` | salary calculation, bulk calculation, payments, slips |
| `/api/subscriptions` | plan list and company subscription updates |
| `/api/reports` | report generation and report history |
| `/api/admin` | admin stats, user management, company suspension |
| `/api/payments` | payment intent, SSLCommerz flow, transaction checks |
| `/api/navigation` | dynamic navigation for authenticated users |

## Key Backend Endpoints

These are the main endpoint patterns defined in `server/src/routes`.

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/forgot-password`
- `PUT /api/auth/reset-password/:token`
- `PUT /api/auth/set-password/:token`
- `GET /api/auth/verify-email/:token`
- `POST /api/auth/resend-verification`
- `GET /api/auth/me`
- `PUT /api/auth/update-password`
- `POST /api/auth/logout`

### Admin

- `GET /api/admin/stats`
- `GET /api/admin/users`
- `PUT /api/admin/users/:id/status`
- `GET /api/admin/companies`
- `PUT /api/admin/companies/:id/suspend`

### Company

- `POST /api/companies`
- `GET /api/companies`
- `GET /api/companies/:id`
- `PUT /api/companies/:id`
- `DELETE /api/companies/:id`
- `GET /api/companies/:id/stats`
- `GET /api/companies/:id/users-count`

### Workers

- `POST /api/workers/complete-registration/:token`
- `GET /api/workers/attendance/today`
- `GET /api/workers/attendance/monthly`
- `POST /api/workers/:id/attendance`
- `GET /api/workers/check`
- `POST /api/workers`
- `POST /api/workers/create-with-password-setup`
- `POST /api/workers/invite`
- `GET /api/workers`
- `GET /api/workers/:id`
- `PUT /api/workers/:id`
- `DELETE /api/workers/:id`

### Products

- `POST /api/products`
- `GET /api/products`
- `GET /api/products/stock-value`
- `GET /api/products/:id`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `PUT /api/products/:id/inventory`

### Sales

- `POST /api/sales/orders`
- `POST /api/sales/memos`
- `GET /api/sales/orders`
- `GET /api/sales/orders/:id`
- `PUT /api/sales/orders/:id`
- `POST /api/sales/orders/:id/email`
- `GET /api/sales/stats`
- `GET /api/sales/sample`
- `GET /api/sales/memos`
- `PUT /api/sales/orders/:id/status`

### Customers

- `POST /api/customers`
- `GET /api/customers/due-summary`
- `GET /api/customers`
- `GET /api/customers/:id/due-history`
- `POST /api/customers/:id/collect-due`
- `GET /api/customers/:id`
- `PUT /api/customers/:id`
- `DELETE /api/customers/:id`

### Inventory

- `GET /api/inventory`
- `GET /api/inventory/alerts`
- `POST /api/inventory/transfer`

### Salary

- `POST /api/salary/calculate`
- `POST /api/salary/calculate-all`
- `POST /api/salary/pay`
- `GET /api/salary`
- `PUT /api/salary/:id/pay`
- `GET /api/salary/:id/slip`

### Reports

- `POST /api/reports/generate`
- `GET /api/reports`
- `GET /api/reports/:id`

### Subscription And Payments

- `GET /api/subscriptions/company/:companyId`
- `GET /api/subscriptions/plans`
- `PUT /api/subscriptions/company/:companyId`
- `POST /api/payments/create-intent`
- `POST /api/payments/sslcommerz-init`
- `POST /api/payments/verify`
- `GET /api/payments/transactions`

## Subscription Plans In Code

`server/src/config/payments.js` defines these plans:

| Plan | Worker Limit | Monthly Fee |
| --- | --- | --- |
| `basic` | 10 | 200 |
| `standard` | 25 | 350 |
| `premium` | 100 | 600 |

## Tech Stack

### Frontend

- React 19
- React Router
- Vite
- Tailwind CSS 4
- Radix UI
- TanStack Query
- Redux Toolkit
- Axios
- Recharts
- Firebase client services

### Backend

- Node.js
- Express 5
- MongoDB with Mongoose
- JWT-based authentication
- Joi validation
- Nodemailer
- Cloudinary
- SSLCommerz
- Helmet
- CORS
- Morgan
- Compression

### Deployment

- Vercel
- GitHub Actions

## Project Structure

```text
.
|- client/               React frontend
|- server/               Express backend
|- shared/               shared code/assets
|- scripts/              utility scripts
|- docs/                 extra documentation
|- .github/workflows/    GitHub Actions workflows
|- vercel.json           Vercel routing/build config
|- docker-compose.yml    local container setup
```

## Local Development

### 1. Install dependencies

```bash
npm install
cd client && npm install
cd ../server && npm install
```

### 2. Create environment files

At minimum, the code expects backend variables such as:

```env
MONGODB_URI=
JWT_SECRET=
FRONTEND_URL=
APP_NAME=Karkhana.shop
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASS=
REQUIRE_EMAIL_VERIFICATION=false
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
SSLCOMMERZ_SANDBOX=true
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

Optional frontend variables used in the client:

```env
VITE_API_URL=https://kharkhana-server.vercel.app/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_MEASUREMENT_ID=
VITE_FIREBASE_DATABASE_URL=
VITE_FIREBASE_VAPID_KEY=
VITE_IMGBB_API_KEY=
```

### 3. Run the app

From the project root:

```bash
npm run dev
```

Or run frontend and backend separately:

```bash
npm run client
npm run server
```

### 4. Build

```bash
npm run build
```

## Deployment Notes

- `vercel.json` is configured for a Vite frontend and Node backend
- `.github/workflows/node.js.yml` contains validation and Vercel deployment steps
- backend server code includes Vercel-aware database initialization
- production mode serves the built frontend from the backend for SPA routing

## Notes About Current Codebase

- The frontend uses `client/src/lib/api.js` with `VITE_API_URL` fallback to `/api`
- There is also a `client/src/utils/api.js` reference in some files, so API helper usage may not be fully standardized yet
- Firebase config is present in the client, but actual production usage depends on your environment values and enabled features
- Some deployment and CORS notes already exist in the repository under markdown docs

## Repository Goal

This project is intended to be a complete business operations system where one platform can cover:

- company onboarding
- user authentication
- worker lifecycle management
- sales and customer handling
- inventory and product tracking
- payroll operations
- reporting
- subscriptions and payments
- platform-level admin control


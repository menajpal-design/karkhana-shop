# Role-Based Access Control (RBAC) Security Implementation

## Overview
Every role now has secure, role-based access control for all backend routes. Users can only access and perform actions appropriate for their role level. Lower-level users cannot access higher-level routes.

## Role Hierarchy

```
Admin (10)         <- Highest access, bypasses all role checks
└─ Owner (5)       <- Company owner, full access
   └─ Manager (4)  <- Can manage workers, view reports, handle inventory
      └─ Group Leader (3) <- Can manage workers, view data
         └─ Sales Executive (2) <- Can create sales orders
            └─ Worker (1)  <- Lowest level, can only view own data
```

## Route Protection by Feature

### 1. **Worker Management** (`/api/workers`)
- **Create/Update/Delete Workers**: `owner`, `manager`, `group_leader`, `admin`
- **View Workers**: All authenticated users
- **Availability Check**: Only workers and sales executives+

### 2. **Salary Management** (`/api/salary`)
- **Calculate/Pay Salary**: `owner`, `manager`, `admin` only
- **View Salary Slips**: All authenticated users

### 3. **Role Management** (`/api/roles`)
- **Create/Update/Delete Roles**: `owner`, `admin` only
- **View Roles**: All authenticated users

### 4. **Sales** (`/api/sales`)
- **Create Orders/Memos**: `sales_executive`, `group_leader`, `manager`, `owner`, `admin`
- **Update Orders**: `sales_executive` and above
- **Update Order Status**: `manager`, `owner`, `admin` only
- **View Sales Stats**: `group_leader` and above
- **View Orders/Memos**: All authenticated users

### 5. **Products** (`/api/products`)
- **Create/Update Products**: `owner`, `manager`, `admin` only
- **Delete Products**: `owner`, `admin` only
- **Update Inventory**: `owner`, `manager`, `admin` only
- **View Products**: All authenticated users

### 6. **Inventory** (`/api/inventory`)
- **View/Transfer Inventory**: `group_leader` and above
- **Stock Alerts**: `manager`, `owner`, `admin` only

### 7. **Reports** (`/api/reports`)
- **Generate Reports**: `owner`, `manager`, `admin` only
- **View Reports**: `group_leader` and above

### 8. **Company** (`/api/companies`)
- **Create/Update/Delete Company**: `owner`, `admin` only
- **View Company Stats**: `manager`, `owner`, `admin` only
- **View Companies**: All authenticated users

## How It Works

### Server-Side Protection
Every protected route now uses the `authorize()` middleware:

```javascript
router.post('/salary/calculate', 
  authorize('owner', 'manager', 'admin'),  // Only these roles
  calculateSalary
)
```

### Access Denied Response
When a user without proper role tries to access a protected route:

```json
{
  "success": false,
  "message": "Access denied. Required role(s): owner, manager. Your role: worker"
}
```

HTTP Status: **403 Forbidden**

### Role Hierarchy Checking
- Admin automatically bypasses all role checks
- Owner has full access to all company features
- Each role can only perform actions their level allows
- No cross-role access possible

## Implementation Details

### Middleware Files
1. **`/server/src/middleware/authMiddleware.js`**
   - `protect`: Verifies JWT token and loads user
   - `authorize()`: Checks if user's role is in allowed list

2. **`/server/src/middleware/roleAuthMiddleware.js`** (New)
   - `authorizeByRole()`: Allow specific roles
   - `authorizeByLevel()`: Allow by hierarchy level
   - `denyRoles()`: Block specific roles

3. **`/server/src/middleware/roleMiddleware.js`**
   - `checkCompanyAccess()`: Ensure user has access to company
   - `checkPermission()`: Check granular permissions from Role model

### Protected Routes
Updated route files:
- ✅ `/server/src/routes/workerRoutes.js`
- ✅ `/server/src/routes/salaryRoutes.js`
- ✅ `/server/src/routes/roleRoutes.js`
- ✅ `/server/src/routes/salesRoutes.js`
- ✅ `/server/src/routes/productRoutes.js`
- ✅ `/server/src/routes/inventoryRoutes.js`
- ✅ `/server/src/routes/reportRoutes.js`
- ✅ `/server/src/routes/companyRoutes.js`

## Testing

Run the authorization tests:
```bash
cd server
node test-roles.js
```

Expected output: All 6 tests pass ✅

## Security Features

1. **No Cross-Role Access**: Users cannot access routes meant for other roles
2. **Hierarchy Enforcement**: Lower roles cannot access higher-level features
3. **Admin Override**: Admin role can access anything (system maintenance)
4. **Company Isolation**: Role middleware ensures users only access companies they're in
5. **Permission Granularity**: Company-specific roles have additional permission checks

## Next Steps

1. **Client-Side Enforcement**: Frontend already uses `roleUtils.js` to hide UI for unauthorized roles
2. **Error Handling**: Frontend gracefully handles 403 responses
3. **Audit Logging**: Consider logging all 403 denials for security audit
4. **Testing**: Frontend tests confirm UI matches backend enforcement

## Example: Worker Cannot Access Admin

**Client-side**: Worker doesn't see "Admin" link in sidebar ✓

**Server-side**: If worker tries to access `/api/admin`:
```json
HTTP/2 403
{
  "success": false,
  "message": "Access denied. Required role(s): admin. Your role: worker"
}
```

## Deployment

All changes are ready for production deployment:
- ✅ Mongoose options fixed for Vercel compatibility
- ✅ All routes protected with role checks
- ✅ Error responses include CORS headers
- ✅ Local testing passes

Deploy to Vercel when ready:
```bash
vercel --prod
```

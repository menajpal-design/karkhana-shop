# Role-Based Access Control Implementation

## Overview
This document outlines the complete role-based access control (RBAC) system implemented across both client and server.

## Role Hierarchy

The system defines a strict role hierarchy where higher-level roles can manage lower-level roles:

```
Owner (5) > Manager (4) > Group Leader (3) > Sales Executive (2) > Worker (1)
Admin (10) - Special administrative role
```

### Role Assignments by Level

- **Owner**: Can assign Owner, Manager, Group Leader, Sales Executive, Worker
- **Manager**: Can assign Manager, Group Leader, Sales Executive, Worker
- **Group Leader**: Can assign Group Leader, Sales Executive, Worker
- **Sales Executive**: Can assign Worker
- **Worker**: Cannot assign any roles
- **Admin**: Can assign all roles

## Sidebar Navigation (Client-Side)

Each role sees a different sidebar menu based on their access level:

### Owner - Full Access
- Dashboard
- Switch Company
- Workers ✓
- Roles ✓
- Products ✓
- Inventory ✓
- Sales ✓
- Customers ✓
- Salary ✓ (Management only)
- Reports ✓
- Settings ✓ (Management only)

### Manager - Full Access (Same as Owner)
- Dashboard
- Switch Company
- Workers ✓
- Roles ✓
- Products ✓
- Inventory ✓
- Sales ✓
- Customers ✓
- Salary ✓
- Reports ✓
- Settings ✓

### Group Leader - Limited Access
- Dashboard
- Switch Company
- Workers ✓ (View only, cannot manage salary/roles)
- Products ✓
- Inventory ✓
- Sales ✓
- Customers ✓
- Reports ✓

### Sales Executive - Sales Only
- Dashboard
- Switch Company
- Products ✓
- Inventory ✓
- Sales ✓
- Customers ✓
- Reports ✓

### Worker - Basic Access
- Dashboard
- Switch Company
- Products ✓
- Inventory ✓
- Sales ✓
- Customers ✓
- Reports ✓

## Page Access Control

Pages have role-based access restrictions:

| Page | Owner | Manager | Group Leader | Sales Exec | Worker |
|------|-------|---------|--------------|-----------|--------|
| Dashboard | ✓ | ✓ | ✓ | ✓ | ✓ |
| Workers | ✓ | ✓ | ✓ | ✗ | ✗ |
| Roles | ✓ | ✓ | ✗ | ✗ | ✗ |
| Products | ✓ | ✓ | ✓ | ✓ | ✓ |
| Inventory | ✓ | ✓ | ✓ | ✓ | ✓ |
| Sales | ✓ | ✓ | ✓ | ✓ | ✓ |
| Customers | ✓ | ✓ | ✓ | ✓ | ✓ |
| Salary | ✓ | ✓ | ✗ | ✗ | ✗ |
| Reports | ✓ | ✓ | ✓ | ✓ | ✓ |
| Settings | ✓ | ✓ | ✗ | ✗ | ✗ |

## Implementation Files

### Server-Side (Backend)

**File: `/server/src/controllers/navigationController.js`**
- Implements role-based navigation filtering
- Returns different navigation items based on user role
- Returns role-specific quick actions

**File: `/server/src/models/CompanyUser.js`**
- Stores user role information within each company
- Links users to companies with specific roles

### Client-Side (Frontend)

**File: `/client/src/lib/roleUtils.js`** ⭐ New
- Core RBAC utility functions
- Functions available:
  - `getAllowedRoles(userRole)` - Get roles a user can assign
  - `canAssignRole(userRole, targetRole)` - Check if role can assign another role
  - `canViewRole(userRole, targetRole)` - Check if role can view another role
  - `getViewableRoles(userRole)` - Get all roles user can view
  - `canAddWorker(userRole)` - Check if user can add new workers
  - `canEditWorker(userRole, workerRole)` - Check if user can edit a worker
  - `canDeleteWorker(userRole, workerRole)` - Check if user can delete a worker
  - `canAccessPage(userRole, pageName)` - Check page access
  - `filterWorkersByRole(workers, userRole)` - Filter visible workers
  - `getNavItemsByRole(userRole)` - Get sidebar items for role

**File: `/client/src/components/layout/Sidebar.jsx`** (Updated)
- Dynamic sidebar using `getNavItemsByRole()` function
- Shows only pages accessible to current user role
- Respects role hierarchy

**File: `/client/src/pages/company/Workers.jsx`** (Updated)
- Dynamic role dropdown - shows only roles user can assign
- Workers list filtered by viewable roles
- Only shows "Add Worker" button to authorized users

**File: `/client/src/pages/company/Roles.jsx`** (Updated)
- Added access control check
- Only Owner and Manager can access

**File: `/client/src/pages/company/Salary.jsx`** (Updated)
- Added access control check
- Only Owner and Manager can access

**File: `/client/src/pages/company/Settings.jsx`** (Updated)
- Added access control check
- Only Owner and Manager can access

**File: `/client/src/services/navigationService.js`**
- Fetches role-based navigation from server

## Usage Examples

### Checking if user can perform action:
```javascript
import { canAssignRole, canAccessPage, getViewableRoles } from '@/lib/roleUtils'

// Check if current user can assign 'manager' role
if (canAssignRole(userRole, 'manager')) {
  // Show role option
}

// Check if user can access a page
if (canAccessPage(userRole, 'salary')) {
  // Show page content
} else {
  // Show access denied message
}

// Get all roles this user can view/manage
const viewableRoles = getViewableRoles(userRole)
const filteredWorkers = filterWorkersByRole(workers, userRole)
```

### Adding access control to new pages:
```javascript
import { canAccessPage } from '@/lib/roleUtils'

const MyPage = () => {
  const { user } = useAuth()
  
  if (!canAccessPage(user?.role, 'my-page-name')) {
    return <AccessDeniedComponent />
  }
  
  // Page content...
}
```

## Server-Side Navigation Endpoint

**GET /navigation**

Returns role-specific navigation items:

```javascript
{
  success: true,
  navigation: {
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: 'Home' },
      { to: '/dashboard/workers', label: 'Workers', icon: 'Users' },
      // ... other items based on role
    ],
    quickActions: [
      { label: 'New Sale', icon: 'Tag', to: '/dashboard/sales' },
      // ... other actions based on role
    ],
    userRole: 'manager'
  }
}
```

## Testing Access Control

1. **As Owner**: Access all pages and see full sidebar
2. **As Manager**: Access all pages same as owner
3. **As Group Leader**: Cannot see Workers/Roles/Salary/Settings menu items
4. **As Sales Executive**: Cannot see Workers/Roles menu items
5. **As Worker**: Cannot see Workers/Roles/Salary/Settings menu items
   - Can see: Dashboard, Products, Inventory, Sales, Customers, Reports

## Security Considerations

1. **Client-Side Filtering**: UI hides unauthorized options
2. **Server-Side Validation**: API endpoints should also validate user permissions
3. **Company Isolation**: Each user can only see/manage roles within their assigned company
4. **Role Hierarchy**: Prevents privilege escalation

## Future Enhancements

1. Add granular permission system (module-based permissions)
2. Implement audit logging for role assignments
3. Add role templates for common configurations
4. Implement time-based role assignments
5. Add role delegation capabilities

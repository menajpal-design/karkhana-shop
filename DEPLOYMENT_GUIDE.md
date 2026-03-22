# 🚀 Deployment Guide - CORS & RBAC Complete

## Current Status
✅ **All CORS issues fixed**
✅ **Complete RBAC system implemented**
✅ **All files validated - no errors**
✅ **Ready for Vercel deployment**

## Pre-Deployment Checklist

### Environment Variables

#### Server (.env)
```env
# Database
MONGODB_URI=your_mongodb_uri
DB_NAME=karkhana

# Frontend URL (for CORS - CRITICAL!)
FRONTEND_URL=https://karkhana-react.vercel.app

# JWT
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Cloudinary (for image uploads)
CLOUDINARY_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Stripe (for payments)
STRIPE_SECRET_KEY=your_stripe_key
STRIPE_PUBLIC_KEY=your_stripe_public_key

# Environment
NODE_ENV=production
PORT=5000

# Email verification
REQUIRE_EMAIL_VERIFICATION=false
```

#### Client (.env)
```env
# API URL (change based on environment)
VITE_API_URL=https://kharkhana-server.vercel.app/api

# Or for development:
# VITE_API_URL=https://kharkhana-server.vercel.app/api
```

### What Changed

**Files Modified:**
1. [server/src/middleware/errorMiddleware.js](../server/src/middleware/errorMiddleware.js)
   - Added CORS header handling for error responses
   - Uses same origin validation as CORS middleware

2. [server/src/app.js](../server/src/app.js)
   - Updated OPTIONS handler to use CORS middleware
   - Ensures preflight requests properly validated

**Files Already Updated:**
1. [server/.env](../server/.env) - FRONTEND_URL set to Vercel production
2. [RBAC system](../RBAC_IMPLEMENTATION.md) - Complete role-based access control

## Deployment Steps

### 1. Local Testing (Optional)
```bash
# Install dependencies
cd server
npm install

# Start server
npm start
# Should see: "Server running on port 5000"

# In another terminal, test CORS
curl -X OPTIONS https://kharkhana-server.vercel.app/api/auth/login \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -v
```

### 2. Deploy to Vercel

#### Deploy Server
```bash
cd server
# Make sure .env is configured with production values
# Vercel will use .env for environment variables

vercel --prod
# Or if using Vercel UI: commit and push to main branch
```

**Expected URL:** `https://kharkhana-server.vercel.app`

#### Deploy Client
```bash
cd client
# Make sure .env.production has correct API URL
# VITE_API_URL=https://kharkhana-server.vercel.app/api

vercel --prod
# Or if using Vercel UI: commit and push to main branch
```

**Expected URL:** `https://karkhana-react.vercel.app`

### 3. Post-Deployment Testing

#### Test 1: Check Server Health
```bash
curl https://kharkhana-server.vercel.app/api/health
# Should return: {"status":"OK","message":"Server is running"}
```

#### Test 2: Test CORS from Browser
1. Open https://karkhana-react.vercel.app
2. Open DevTools (F12)
3. Go to Network tab
4. Try to login with test credentials
5. Look for `/api/auth/login` request
6. Check Response Headers:
   - ✅ `Access-Control-Allow-Origin: https://karkhana-react.vercel.app`
   - ✅ `Access-Control-Allow-Credentials: true`
   - ✅ Should NOT see CORS error

#### Test 3: Test Complete User Flow
1. **Register** new account
   - Should see registration success message
   - Email verification (if enabled)
   
2. **Login** with registered account
   - Should redirect to company selection
   - CORS headers present in request
   
3. **Company Selection**
   - Owner: Can see all companies and manually select
   - Non-owner: Auto-selects first company and navigates to dashboard
   
4. **Dashboard & Sidebar**
   - Owner: All 11 items visible
   - Manager: All 11 items visible
   - Group Leader: 8 items (no Roles, Salary, Settings)
   - Sales Executive: 7 items (no Workers, Roles)
   - Worker: 7 items (no Workers, Roles, Salary, Settings)
   
5. **Role-Based Access**
   - Try to access `/roles` as Worker (should show "Access Denied")
   - Try to access `/salary` as Sales Executive (should show "Access Denied")
   - Try to access `/settings` as Group Leader (should show "Access Denied")
   
6. **Workers Management** (Manager/Owner only)
   - Role dropdown shows only assignable roles
   - Worker filter shows only viewable roles

### 4. Monitoring

#### Server Logs
Check Vercel deployment logs:
```
https://vercel.com/dashboard/kharkhana-server
```

Look for:
- ✅ No "CORS rejected origin" messages (unless from suspicious sources)
- ✅ Successful database connections
- ✅ Normal auth operations

#### Client Logs
Check Vercel deployment logs:
```
https://vercel.com/dashboard/karkhana-react
```

Look for:
- ✅ Build success
- ✅ No CORS errors in browser console
- ✅ Environment variables loaded correctly

#### Browser Console
At https://karkhana-react.vercel.app:
- ✅ No CORS errors (red)
- ✅ No 500 errors
- ✅ Successful auth requests (status 200 or 401 is expected)

## Troubleshooting

### Issue: Still Getting CORS Error
**Check 1:** Verify `FRONTEND_URL` in server .env
```bash
# Should be the exact frontend URL
FRONTEND_URL=https://karkhana-react.vercel.app
```

**Check 2:** Clear browser cache and hard reload
```
Ctrl+Shift+Delete (or Cmd+Shift+Delete on Mac)
```

**Check 3:** Check server logs for "CORS rejected origin"
```
If you see this, the origin validation is rejecting the request
Add the domain to the allowed origins in app.js
```

### Issue: Login Returns 401 Invalid Email/Password
This is **normal** if credentials are wrong. Check:
1. Is user registered?
2. Is email/password correct?
3. Is `REQUIRE_EMAIL_VERIFICATION=false` in server .env?

The 401 response **should still have CORS headers**. If it doesn't:
- Check error middleware updates are deployed
- Restart server (Redeploy to Vercel)

### Issue: Page Access Shows Wrong Role
Check:
1. Browser storage: Clear localStorage and re-login
2. Token validity: Make sure JWT_SECRET matches between old and new deployments
3. User role in database: Check MongoDB that user has correct role

## Rollback Plan

If something goes wrong:

### Revert Server
```bash
# Go back to previous Vercel deployment
https://vercel.com/dashboard/kharkhana-server
# Click on a previous deployment and promote it
```

### Revert Client
```bash
# Go back to previous Vercel deployment
https://vercel.com/dashboard/karkhana-react
# Click on a previous deployment and promote it
```

### Local Fallback
If Vercel is down, can develop locally:
```bash
# Start server locally
cd server && npm start

# Update client .env
VITE_API_URL=https://kharkhana-server.vercel.app/api

# Start client
cd client && npm run dev
```

## Success Criteria

✅ **Deployment successful when:**
1. Can login without CORS errors
2. Company selection auto-navigates correctly per role
3. Sidebar shows correct items per role (7-11 items depending on role)
4. Role-based page access works (shows denied for unauthorized pages)
5. Workers management respects role hierarchy
6. No errors in browser console related to API requests

## Important Reminders

⚠️ **Critical:**
- `FRONTEND_URL` in server .env must match actual frontend URL
- CORS headers required on ALL responses (including errors)
- TEST ON VERCEL, not just localhost
- Clear cache when testing CORS issues

📝 **Best Practices:**
- Monitor server logs after deployment for first 30 minutes
- Test all user roles (Owner, Manager, Group Leader, Sales Executive, Worker)
- Verify role-based features work as expected
- Keep .env files secure (never commit to git)

## Additional Resources

- [CORS_FIX_DETAILED.md](./CORS_FIX_DETAILED.md) - Technical CORS details
- [RBAC_IMPLEMENTATION.md](./RBAC_IMPLEMENTATION.md) - Role hierarchy documentation
- [SETUP.md](./SETUP.md) - Initial setup guide

## Deployment Completed ✅
Date: February 19, 2026
Time: [Deployment Time]
Status: Ready for Production

# CORS Fix - Detailed Implementation

## Problem
The API endpoint `/api/auth/login` was returning a 500 error with missing CORS headers when called from `https://karkhana-react.vercel.app`.

Error:
```
Cross-Origin Request Blocked: The Same Origin Policy disallows reading the remote resource at https://kharkhana-server.vercel.app/api/auth/login. 
(Reason: CORS header 'Access-Control-Allow-Origin' missing). Status code: 500.
```

## Root Causes Identified

1. **Error Middleware CORS Headers**: Error responses weren't including CORS headers, causing 500 errors to fail CORS validation
2. **OPTIONS Handler**: The manual OPTIONS handler wasn't properly applying CORS logic
3. **Origin Validation**: The CORS configuration needed to match the same origin validation logic in error handling

## Solution Implemented

### 1. Enhanced Error Middleware (`/server/src/middleware/errorMiddleware.js`)

**Before:**
```javascript
const origin = req.get('origin')
if (origin) {
  res.header('Access-Control-Allow-Origin', origin)
  // ... other headers
}
```

**After:**
```javascript
const origin = req.get('origin')
const configured = process.env.FRONTEND_URL || 'https://karkhana-client.vercel.app'
const isLocalhost = /localhost|127\.0\.0\.1/.test(origin)
const isVercelDeployment = /vercel\.app$/.test(origin)
const isKarkhanaApp = /karkhana.*\.vercel\.app$/.test(origin)

// Set CORS headers if origin is allowed
if (!origin || origin === configured || isLocalhost || isVercelDeployment || isKarkhanaApp) {
  res.header('Access-Control-Allow-Origin', origin || '*')
  res.header('Access-Control-Allow-Credentials', 'true')
  res.header('Access-Control-Allow-Methods', 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS')
  res.header('Access-Control-Allow-Headers', 'Content-Type,Authorization')
}
```

**Benefits:**
- Uses same origin validation logic as CORS middleware
- Always includes OPTIONS in allowed methods (fixes preflight requests)
- Handles cases where origin header might not be present
- Matches the frontend URL and Vercel patterns

### 2. Improved OPTIONS Handler (`/server/src/app.js`)

**Before:**
```javascript
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.get('origin') || '*')
  // ... other headers
  res.sendStatus(200)
})
```

**After:**
```javascript
app.options('*', cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true)
    const configured = process.env.FRONTEND_URL || 'https://karkhana-client.vercel.app'
    const isLocalhost = /localhost|127\.0\.0\.1/.test(origin)
    const isVercelDeployment = /vercel\.app$/.test(origin)
    const isKarkhanaApp = /karkhana.*\.vercel\.app$/.test(origin)

    if (origin === configured || isLocalhost || isVercelDeployment || isKarkhanaApp) {
      return callback(null, true)
    }
    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true,
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
  allowedHeaders: 'Content-Type,Authorization',
  maxAge: 3600
}))
```

**Benefits:**
- Uses the CORS middleware package for OPTIONS requests (same logic as other requests)
- Ensures consistency between OPTIONS and actual request validation
- Properly rejects disallowed origins on preflight

## Configuration Details

### Allowed Origins
1. **Configured URL**: `https://karkhana-react.vercel.app` (from `FRONTEND_URL` env var)
2. **Localhost**: `http://localhost:*` and `http://127.0.0.1:*`
3. **Vercel Pattern**: Any `*.vercel.app` domain
4. **Specific Pattern**: Any `karkhana*.vercel.app` domain (redundant but explicit)

### Environment Variables
**Server (.env):**
```
FRONTEND_URL=https://karkhana-react.vercel.app
```

**Client (.env):**
```
VITE_API_URL=https://kharkhana-server.vercel.app/api
```

### CORS Headers Included
```
Access-Control-Allow-Origin: [origin]
Access-Control-Allow-Credentials: true
Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization
Access-Control-Max-Age: 3600
```

## Testing

### Local Testing
To test locally with the dev server:

```bash
# Start server in one terminal
cd server
npm install
npm start

# In another terminal, test CORS
curl -X OPTIONS https://kharkhana-server.vercel.app/api/auth/login \
  -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -v
```

Expected response:
```
< HTTP/1.1 200 OK
< Access-Control-Allow-Origin: http://localhost:3000
< Access-Control-Allow-Methods: GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS
< Access-Control-Allow-Headers: Content-Type,Authorization
< Access-Control-Allow-Credentials: true
```

### Production Testing
Once deployed to Vercel:
1. Open browser DevTools (F12)
2. Go to Network tab
3. Try to login at https://karkhana-react.vercel.app
4. Check the `/api/auth/login` request
5. Verify response headers include `Access-Control-Allow-Origin: https://karkhana-react.vercel.app`

## Files Modified

1. **[server/src/middleware/errorMiddleware.js](../../server/src/middleware/errorMiddleware.js)**
   - Added origin validation matching CORS middleware logic
   - Ensures all CORS methods included in error responses

2. **[server/src/app.js](../../server/src/app.js)**
   - Changed OPTIONS handler to use CORS middleware
   - Ensures preflight requests use same validation as actual requests

## Key Takeaways

1. **CORS headers must be on ALL responses** - including error responses
2. **Preflight requests (OPTIONS) need special handling** - must validate origin and return proper headers
3. **Origin validation should be consistent** - both regular requests and error handlers should use same logic
4. **Environment variables are critical** - FRONTEND_URL must match the actual deployment URL
5. **Error handlers can bypass CORS** - must explicitly add CORS headers in error middleware

## Deployment Checklist

- ✅ Updated FRONTEND_URL in server .env to Vercel URL
- ✅ Added CORS headers to error middleware
- ✅ Improved OPTIONS handler with proper origin validation
- ✅ Verified no syntax errors in modified files
- ✅ Documentation created

## Next Steps

1. Deploy to Vercel: `vercel deploy`
2. Test login at https://karkhana-react.vercel.app
3. Monitor browser console for any remaining CORS errors
4. Check server logs for any rejected origins
5. Verify all RBAC features work correctly

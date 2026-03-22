# CORS Error Fix

## Issue
Your deployed application shows: **"CORS Missing Allow Origin"**

## Root Cause
The server's `FRONTEND_URL` environment variable doesn't match your actual frontend deployment URL.

**Current Deployment URLs**:
- Frontend: `https://karkhana-react.vercel.app`
- Backend: `https://kharkhana-server.vercel.app`

## Solution

### Step 1: Update Server Environment Variable

1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Select your **server project** (kharkhana-server)
3. Click **Settings** → **Environment Variables**
4. Find `FRONTEND_URL` or add it if missing
5. Set the value to:
   ```
   https://karkhana-react.vercel.app
   ```
   ⚠️ **No trailing slash!**

6. Click **Save**

### Step 2: Update Client Environment Variable

1. Select your **client project** (karkhana-react)
2. Click **Settings** → **Environment Variables**
3. Find `VITE_API_URL` or add it if missing
4. Set the value to:
   ```
   https://kharkhana-server.vercel.app/api
   ```
   ⚠️ **No trailing slash!**

5. Click **Save**

### Step 3: Redeploy Both Projects

#### Redeploy Server:
1. Go to **Deployments** tab in server project
2. Click on the **latest deployment**
3. Click **... (three dots)** → **Redeploy**
4. Wait for deployment to complete

#### Redeploy Client:
1. Go to **Deployments** tab in client project
2. Click on the **latest deployment**
3. Click **... (three dots)** → **Redeploy**
4. Wait for deployment to complete

---

## Verification

After redeploying:

1. **Clear your browser cache** (Ctrl+Shift+R or Cmd+Shift+R)
2. Visit: `https://karkhana-react.vercel.app`
3. Open **DevTools** → **Network** tab
4. Try to **Sign In**
5. Check the network request - it should now succeed without CORS error

---

## Understanding the CORS Configuration

In `server/src/app.js`, the CORS middleware checks:

```javascript
const configured = process.env.FRONTEND_URL || 'https://karkhana-client.vercel.app'

if (origin === configured || isLocalhost) {
  return callback(null, true)  // Allow request
}
```

This means:
- ✅ Requests from `process.env.FRONTEND_URL` are allowed
- ✅ Requests from localhost are allowed (for development)
- ❌ Requests from other domains are blocked

---

## Environment Variables Checklist

### Server (kharkhana-server.vercel.app)
- [ ] `FRONTEND_URL=https://karkhana-react.vercel.app`
- [ ] `MONGODB_URI=mongodb+srv://...`
- [ ] `JWT_SECRET=...`
- [ ] `NODE_ENV=production`
- [ ] `SMTP_HOST=smtp.gmail.com`
- [ ] `SMTP_PORT=587`
- [ ] `SMTP_USER=...`
- [ ] `SMTP_PASS=...`
- [ ] Other environment variables from `.env`

### Client (karkhana-react.vercel.app)
- [ ] `VITE_API_URL=https://kharkhana-server.vercel.app/api`
- [ ] `VITE_APP_NAME=Karkhana.shop`
- [ ] `VITE_APP_VERSION=1.0.0`
- [ ] `VITE_IMGBB_API_KEY=...`

---

## Common Mistakes

### ❌ Wrong: Trailing Slash
```
FRONTEND_URL=https://karkhana-react.vercel.app/
```

### ✅ Correct: No Trailing Slash
```
FRONTEND_URL=https://karkhana-react.vercel.app
```

### ❌ Wrong: HTTP instead of HTTPS
```
FRONTEND_URL=http://karkhana-react.vercel.app
```

### ✅ Correct: HTTPS
```
FRONTEND_URL=https://karkhana-react.vercel.app
```

### ❌ Wrong: Typo in URL
```
FRONTEND_URL=https://karkhana-client.vercel.app
```
(Your actual URL is `karkhana-react`, not `karkhana-client`)

### ✅ Correct: Exact URL
```
FRONTEND_URL=https://karkhana-react.vercel.app
```

---

## Need More Help?

If CORS errors persist after following these steps:

1. **Check Vercel Logs**:
   - Server Project → Deployments → Latest → View Function Logs
   - Look for any error messages

2. **Verify Environment Variables**:
   - Settings → Environment Variables
   - Make sure they're set for "Production" environment

3. **Hard Refresh Browser**:
   - Chrome/Edge: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
   - Firefox: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)

4. **Check Network Tab**:
   - Open DevTools → Network
   - Look at the failed request headers
   - Check if `Origin` header matches your frontend URL

---

**Status**: Ready to fix! Just update the environment variables and redeploy.

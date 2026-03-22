# 🚀 Quick Action Plan - Get Production Working

## Current Status
✅ Code fixes complete - CORS now working locally
⚠️ Production broken - Environment variables not configured

## What You Need to Do (5 minutes)

### Step 1: Open Vercel Dashboard
https://vercel.com/dashboard → Select `kharkhana-server` project

### Step 2: Go to Settings → Environment Variables

### Step 3: Add These Variables
Copy from your local `.env` file and add to Vercel:

| Name | Value |
|------|-------|
| `MONGODB_URI` | Your MongoDB connection string |
| `JWT_SECRET` | Your JWT secret key |
| `SMTP_HOST` | `smtp.gmail.com` |
| `SMTP_PORT` | `587` |
| `SMTP_USER` | Your Gmail email |
| `SMTP_PASS` | Your Gmail app password |
| `FRONTEND_URL` | `https://karkhana-react.vercel.app` |
| `APP_NAME` | `Karkhana.shop` |
| `NODE_ENV` | `production` |

**Important**: For each variable, select **all three environments**:
- [ ] Production
- [ ] Preview  
- [ ] Development

### Step 4: Redeploy
```bash
cd server
vercel deploy --prod
```

### Step 5: Test
Go to https://karkhana-react.vercel.app and try to login

## Expected Results After Fix

✅ Login page loads  
✅ Can enter credentials  
✅ Click "Sign In" → processes login (no CORS errors)  
✅ Company selection page appears (or dashboard if auto-selected)  
✅ Sidebar shows correct items based on role  

## If Still Getting 500 Errors

Check Vercel logs:
```bash
vercel logs https://kharkhana-server.vercel.app --follow
```

Common issues:
- **MongoDB**: Connection string wrong or IP not whitelisted
- **SMTP**: Gmail password wrong (must be app-specific password, not regular password)
- **JWT**: Secret not set

## What Was Actually Fixed

1. **Code crash** → FIXED (PathError)
2. **CORS headers missing** → FIXED (updated middleware)
3. **500 errors returning no CORS headers** → FIXED (error middleware)

## What Wasn't Fixed Yet

- **Environment variables** → You must set them in Vercel dashboard
- **Database connection** → Only works if MONGODB_URI is set
- **Email sending** → Only works if SMTP variables are set

---

**TLDR**: Go to Vercel → Add env vars from local `.env` → Redeploy → Test

This should be done in 5 minutes! ⏱️

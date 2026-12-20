# Vercel Deployment - Environment Variables Setup

## Current Issue
The backend is returning 500 errors on production. This is likely because **environment variables are not configured in Vercel**.

## Solution: Set Environment Variables in Vercel Dashboard

### Required Environment Variables

You must set these in your Vercel project dashboard (**Settings → Environment Variables**):

```
MONGODB_URI=<set-in-environment>
JWT_SECRET=your-secret-key-here-make-it-long-and-random
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password
FRONTEND_URL=https://karkhana-react.vercel.app
APP_NAME=Karkhana.shop
NODE_ENV=production
REQUIRE_EMAIL_VERIFICATION=false
ADMIN_EMAIL=admin@karkhana.shop
```

### Steps to Configure

1. **Go to Vercel Dashboard**
   - Visit https://vercel.com/dashboard
   - Click on your project: `kharkhana-server`

2. **Navigate to Settings**
   - Go to **Settings** → **Environment Variables**

3. **Add Each Variable**
   For each variable above:
   - **Name**: (e.g., `MONGODB_URI`)
   - **Value**: (e.g., your MongoDB connection string)
   - **Environments**: Select `Production`, `Preview`, and `Development`
   - Click **Add**

4. **Redeploy**
   - After setting all variables, redeploy:
   - Either push to git: `git push`
   - Or use: `vercel deploy --prod`

### Example: Setting MongoDB URI

1. In Vercel Dashboard → Settings → Environment Variables
2. Click "Add New"
3. **Name**: `MONGODB_URI`
4. **Value**: `<set-mongodb-uri-in-environment>`
5. **Environments**: Check all three (Production, Preview, Development)
6. Click "Add"

## Verification

After setting variables and redeploying:

1. Check Vercel logs:
   ```bash
   vercel logs https://kharkhana-server.vercel.app
   ```

2. Should see in logs:
   ```
   === LOADING ENVIRONMENT ===
   MONGODB_URI: ✓ Set
   JWT_SECRET: ✓ Set
   SMTP_HOST: ✓ Set
   ...
   ✓ Database initialized successfully
   ✓ Server running
   ```

3. Test the login endpoint:
   ```bash
   curl https://kharkhana-server.vercel.app/api/auth/login \
     -X POST \
     -H "Content-Type: application/json" \
     -d '{"email":"test@test.com","password":"test"}' \
     -H "Origin: https://karkhana-react.vercel.app"
   ```

   Should return:
   - Status: 401 (Unauthorized - correct, invalid credentials)
   - Header: `Access-Control-Allow-Origin: https://karkhana-react.vercel.app` ✅

## CORS Configuration Status

✅ **Backend CORS is now fully configured for production**

The server will:
- Accept requests from `https://karkhana-react.vercel.app`
- Return proper CORS headers on all responses (success, error, etc.)
- Allow credentials (cookies, auth headers)

## Important Notes

⚠️ **Never commit `.env` files to git!**
- Always set sensitive variables in Vercel dashboard
- Use `.env.local` for local development only

⚠️ **Database Connection**
- Ensure MongoDB Atlas IP whitelist includes Vercel IPs
- Or set to allow all IPs (less secure but works)

⚠️ **Email Service**
- Gmail requires "App Password" (not regular password)
- Generate one at: https://myaccount.google.com/apppasswords

## Troubleshooting

**Symptom**: 500 errors in production but works locally
**Solution**: Check environment variables in Vercel dashboard

**Symptom**: Database connection timeout
**Solution**: Check MongoDB Atlas IP whitelist and connection string

**Symptom**: Email not sending
**Solution**: Verify SMTP credentials and app-specific password

## Next Steps

1. ✅ Open Vercel Dashboard
2. ✅ Add all required environment variables
3. ✅ Redeploy the backend
4. ✅ Test login at https://karkhana-react.vercel.app
5. ✅ Verify no CORS errors in browser console

> Security notice: never commit deployment credentials. Previously exposed credentials must be revoked/rotated; use the hosting provider's environment settings. Removing values from this file does not remove prior Git history.

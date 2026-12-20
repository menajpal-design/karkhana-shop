# Vercel Deployment Guide for Karkhana Shop

## Issues Fixed

### 1. ✅ CORS Configuration Typo
- **File**: `server/src/app.js`
- **Issue**: Had `https://karkhana-clint.vercel.app` (typo: "clint")
- **Fixed**: Changed to `https://karkhana-client.vercel.app`

### 2. ✅ Missing Client Vercel Configuration
- **File**: `client/vercel.json` (NEW)
- **Issue**: SPA routing wasn't working on Vercel
- **Fixed**: Added rewrites for proper React Router support

### 3. ✅ Database Connection for Serverless
- **File**: `server/src/config/database.js`
- **Issues**: 
  - Timeout too short (2000ms) for serverless cold starts
  - No connection caching/reuse
  - Used `process.exit()` which doesn't work in serverless
- **Fixed**: 
  - Increased timeout to 10000ms
  - Added connection caching for serverless reuse
  - Throws errors instead of exiting
  - Better connection pooling

### 4. ✅ Server Configuration for Serverless
- **File**: `server/src/server.js`
- **Issues**: 
  - Database connection not properly initialized
  - Missing serverless optimization
- **Fixed**: 
  - Lazy DB initialization on first request
  - Proper serverless/local detection
  - Better error handling

### 5. ✅ Server Vercel Configuration
- **File**: `server/vercel.json`
- **Fixed**: Added production environment variable

---

## Deployment Steps

### A. Deploy Backend (Server)

1. **Create a new Vercel project for the server**
   ```bash
   cd server
   vercel
   ```

2. **Set Environment Variables in Vercel Dashboard**
   
   Go to: Project Settings → Environment Variables
   
   Add these variables (copy from `server/.env`):
   
   ```
   MONGODB_URI=<set-in-environment>
   JWT_SECRET=your_jwt_secret_here_change_in_production
   JWT_EXPIRE=7d
   NODE_ENV=production
   
   # Email Configuration (Gmail)
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=horttia722@gmail.com
   SMTP_PASS=<set-in-environment>
   
   # Cloudinary
   CLOUDINARY_CLOUD_NAME=dhoyu0al2
   CLOUDINARY_API_KEY=<set-in-environment>
   CLOUDINARY_API_SECRET=<set-in-environment>
   
   # Payment Gateway
   SSLCOMMERZ_STORE_ID=<set-in-environment>
   SSLCOMMERZ_STORE_PASSWORD=<set-in-environment>
   SSLCOMMERZ_SANDBOX=true
   
   # Other
   REACT_APP_IMGBB_API_KEY=<set-in-environment>
   APP_NAME=Karkhana.shop
   
   # IMPORTANT: Set this to your ACTUAL frontend URL after deploying frontend
   FRONTEND_URL=https://your-frontend-url.vercel.app
   ```

3. **Note your server deployment URL**
   - After deployment, you'll get a URL like: `https://kharkhana-server.vercel.app`
   - Copy this URL for the next step

4. **Update FRONTEND_URL**
   - After deploying the frontend (next section), come back and update the `FRONTEND_URL` variable

### B. Deploy Frontend (Client)

1. **Update the client environment variable**
   
   Edit `client/.env`:
   ```
   VITE_API_URL=https://YOUR-ACTUAL-SERVER-URL.vercel.app/api
   ```
   Replace `YOUR-ACTUAL-SERVER-URL` with your actual server deployment URL from step A3.

2. **Create a new Vercel project for the client**
   ```bash
   cd client
   vercel
   ```

3. **Set Environment Variables in Vercel Dashboard**
   
   Go to: Project Settings → Environment Variables
   
   Add these variables:
   ```
   VITE_API_URL=https://YOUR-ACTUAL-SERVER-URL.vercel.app/api
   VITE_APP_NAME=Karkhana.shop
   VITE_APP_VERSION=1.0.0
   VITE_IMGBB_API_KEY=<set-in-environment>
   ```

4. **Note your frontend deployment URL**
   - After deployment, you'll get a URL like: `https://karkhana-client.vercel.app`

5. **Go back to server and update FRONTEND_URL**
   - Update the server's `FRONTEND_URL` environment variable in Vercel dashboard to your actual frontend URL
   - Redeploy the server for changes to take effect

### C. Verification

1. **Test Backend Health**
   ```
   Visit: https://your-server-url.vercel.app/api/health
   Should return: {"status":"OK","message":"Server is running"}
   ```

2. **Test Frontend**
   ```
   Visit: https://your-frontend-url.vercel.app
   Should load the login page
   ```

3. **Test CORS**
   - Try logging in from the frontend
   - If you get CORS errors, verify:
     - `FRONTEND_URL` in server environment variables matches your frontend URL exactly
     - Both deployments are using HTTPS

---

## Important Notes

### URL Matching
- The `FRONTEND_URL` in the server **must exactly match** your frontend deployment URL
- No trailing slash
- Must include `https://`

### Environment Variables
- **DO NOT** commit sensitive values to git
- Set all environment variables in Vercel dashboard, not in `.env` files
- After changing environment variables, redeploy the project

### MongoDB Connection
- The serverless functions cache the MongoDB connection between requests
- Cold starts may take 3-5 seconds on first request
- Subsequent requests should be fast (<500ms)

### SMTP Configuration
- Currently using Gmail SMTP
- For production, consider using:
  - SendGrid (more reliable)
  - AWS SES (better deliverability)
  - Postmark (transactional emails)

### Monitoring
- Check Vercel logs for any errors:
  - Server: https://vercel.com/your-username/server-project/logs
  - Client: https://vercel.com/your-username/client-project/logs

---

## Common Issues & Solutions

### Issue: "Network Error" or "Server not connected"
**Cause**: CORS misconfiguration or wrong API URL

**Solutions**:
1. Verify `VITE_API_URL` in client matches actual server URL
2. Verify `FRONTEND_URL` in server matches actual frontend URL
3. Check both URLs use `https://` and have no trailing slashes
4. Redeploy both projects after changing environment variables

### Issue: "MongoDB connection timeout"
**Cause**: Database connection string issue or MongoDB Atlas network access

**Solutions**:
1. Verify `MONGODB_URI` is correct in Vercel dashboard
2. In MongoDB Atlas, add `0.0.0.0/0` to Network Access (allows all IPs)
3. Check MongoDB Atlas cluster is not paused

### Issue: "401 Unauthorized" on all API requests
**Cause**: JWT_SECRET mismatch or not set

**Solutions**:
1. Verify `JWT_SECRET` is set in server environment variables
2. Clear browser localStorage and login again
3. Check server logs for JWT errors

### Issue: Emails not sending
**Cause**: SMTP credentials or configuration issue

**Solutions**:
1. Verify all SMTP variables are set correctly
2. For Gmail, ensure "Less secure app access" is enabled or use App Password
3. Check Vercel logs for email errors
4. Test with a different SMTP provider

---

## File Changes Summary

### Fixed Files:
1. ✅ `server/src/app.js` - Fixed CORS typo
2. ✅ `server/src/config/database.js` - Serverless-optimized connection
3. ✅ `server/src/server.js` - Serverless initialization
4. ✅ `server/vercel.json` - Updated configuration

### New Files:
1. ✅ `client/vercel.json` - SPA routing support
2. ✅ `VERCEL_DEPLOYMENT_GUIDE.md` - This guide

### Files to Update Manually:
1. ⚠️ `client/.env` - Update `VITE_API_URL` with your actual server URL
2. ⚠️ Vercel Dashboard - Set all environment variables for both projects

---

## Next Steps

1. Deploy the server first and note the URL
2. Update `client/.env` with the server URL
3. Deploy the client and note the URL
4. Update server's `FRONTEND_URL` with the client URL
5. Redeploy the server
6. Test the application

**Good luck with your deployment! 🚀**

> Security notice: never commit deployment credentials. Previously exposed credentials must be revoked/rotated; use the hosting provider's environment settings. Removing values from this file does not remove prior Git history.

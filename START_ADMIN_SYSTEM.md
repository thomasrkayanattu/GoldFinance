# Quick Start Guide - Admin System with Database Integration

## Prerequisites
- MongoDB running on localhost:27017
- Node.js installed
- Admin user created in database

---

## Step 1: Build Backend (Required after changes)

```powershell
cd C:\Users\thomas robin\Desktop\project\backend
npm run build
```

**Expected Output:**
```
> golddb-backend@1.0.0 build
> tsc -p .

(No errors - compilation successful)
```

---

## Step 2: Start Backend Server

```powershell
cd C:\Users\thomas robin\Desktop\project\backend
npm start
```

**Expected Output:**
```
> golddb-backend@1.0.0 start
> node dist/server.js

🚀 Server running on port 5000
✅ MongoDB connected successfully
```

---

## Step 3: Start Frontend (New Terminal)

```powershell
cd C:\Users\thomas robin\Desktop\project
npm run dev
```

**Expected Output:**
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
```

---

## Step 4: Login as Admin

1. Open browser: `http://localhost:5173`
2. Click "Login"
3. Use admin credentials:
   - Email: (your admin email)
   - Password: (your admin password)

---

## Step 5: Verify Admin Dashboard

### Check Dashboard Statistics:
- ✅ Total Users (should show real count)
- ✅ Active Loans (should show real amount)
- ✅ Login Verifications (should show today's count)
- ✅ Pending Approvals (should show real count)

### Check Charts:
- ✅ Monthly Revenue chart (should show last 6 months)
- ✅ Loan Status Distribution (should show percentages)

### Check Recent Activities:
- ✅ Should show recent loan applications
- ✅ Should show recent KYC verifications

---

## Step 6: Test Management Pages

### Users Page:
1. Click "Users" in sidebar
2. Verify user list loads
3. Test search functionality
4. Test role filters (all, customer, staff, admin)
5. Click refresh button

### Loans Page:
1. Click "Loans" in sidebar
2. Verify loan list loads
3. Test status filters
4. Check loan details display
5. Click refresh button

### Reports Page:
1. Click "Reports" in sidebar
2. Verify analytics data loads
3. Test CSV download
4. Check risk indicators

---

## Troubleshooting

### Issue: Backend won't start
**Solution:**
```powershell
# Check if MongoDB is running
mongosh

# If not, start MongoDB service
net start MongoDB
```

### Issue: "Failed to fetch" errors
**Solution:**
- Verify backend is running on port 5000
- Check browser console for CORS errors
- Ensure API_URL is correct in frontend

### Issue: 403 Forbidden on admin pages
**Solution:**
- Verify you're logged in as admin
- Check user role in database:
```javascript
// In mongosh:
use goldloan_db
db.users.findOne({ email: "your-admin@email.com" })
// Should show: role: "admin"
```

### Issue: Empty data on dashboard
**Solution:**
- Add test data to database
- Create some loans and KYC requests
- Verify MongoDB connection

---

## Quick Commands Reference

### Backend:
```powershell
# Build
cd backend && npm run build

# Start
cd backend && npm start

# Check logs
# (Watch terminal output)
```

### Frontend:
```powershell
# Start dev server
npm run dev

# Build for production
npm run build
```

### Database:
```powershell
# Connect to MongoDB
mongosh

# Use database
use goldloan_db

# Check users
db.users.find().pretty()

# Check loans
db.loanrequests.find().pretty()

# Check KYC
db.kycrequests.find().pretty()
```

---

## API Testing with PowerShell

### Test Dashboard Stats:
```powershell
$token = "YOUR_JWT_TOKEN"
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/dashboard/stats" -Headers $headers
```

### Test Users List:
```powershell
$token = "YOUR_JWT_TOKEN"
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/users" -Headers $headers
```

### Test Loans List:
```powershell
$token = "YOUR_JWT_TOKEN"
$headers = @{ "Authorization" = "Bearer $token" }
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/loans" -Headers $headers
```

---

## Success Indicators

✅ Backend compiles without errors
✅ Backend starts and connects to MongoDB
✅ Frontend starts on port 5173
✅ Can login as admin
✅ Dashboard shows real numbers (not static data)
✅ Charts display actual data
✅ Users page shows database users
✅ Loans page shows database loans
✅ Reports page shows real analytics
✅ Refresh buttons work
✅ Search and filters work
✅ CSV export works

---

## Next Steps

1. **Add more test data** - Create more users, loans, and KYC requests
2. **Test all features** - Try all filters, searches, and exports
3. **Monitor performance** - Check API response times
4. **Review security** - Ensure only admins can access admin pages
5. **Customize dashboard** - Add more metrics as needed

---

## Support

If you encounter issues:
1. Check this guide's troubleshooting section
2. Review `ADMIN_DATABASE_INTEGRATION.md` for detailed info
3. Check browser console for errors
4. Check backend terminal for errors
5. Verify MongoDB is running and accessible

---

**Last Updated:** 2025-10-06
**Status:** ✅ Ready for use

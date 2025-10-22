# Registration Troubleshooting Guide

## ✅ Backend is Working!

The backend registration endpoint is confirmed working. Test shows successful registration.

## Common Issues & Solutions

### Issue 1: Backend Not Running
**Symptoms**: Cannot connect, network error
**Solution**:
```bash
cd backend
npm run dev
```
**Verify**: http://localhost:5000/api/health should return `{"status":"ok"}`

### Issue 2: Frontend Not Running
**Symptoms**: Page doesn't load
**Solution**:
```bash
npm run dev
```
**Verify**: Frontend should be accessible at http://localhost:5173 or 5174

### Issue 3: CORS Error
**Symptoms**: "CORS policy" error in browser console
**Current Status**: Backend has CORS enabled for all origins (`origin: '*'`)
**Solution**: Already configured correctly

### Issue 4: MongoDB Not Connected
**Symptoms**: "MongoDB connection error" in backend logs
**Solution**:
1. Check `.env` file in backend folder
2. Verify MONGODB_URI is correct
3. Check MongoDB Atlas IP whitelist

### Issue 5: Form Validation Error
**Symptoms**: Error message appears on form
**Common Causes**:
- Passwords don't match
- Password less than 6 characters
- Email format invalid
- Missing required fields

**Solution**: Ensure all fields are filled correctly

### Issue 6: Network/Fetch Error
**Symptoms**: "Failed to fetch" or network error
**Possible Causes**:
- Backend not running
- Wrong API URL
- Firewall blocking

**Solution**:
1. Ensure backend is running on port 5000
2. Check browser console for exact error
3. Try the test HTML file

## Step-by-Step Debugging

### Step 1: Verify Backend
```bash
# In PowerShell
$body = @{
    name='Test User'
    email='test@example.com'
    phone='+91 9876543210'
    password='password123'
    role='customer'
} | ConvertTo-Json

Invoke-WebRequest -Uri http://localhost:5000/api/auth/register `
    -Method POST `
    -Body $body `
    -ContentType 'application/json'
```

**Expected**: Should return success with token

### Step 2: Check Frontend Console
1. Open browser (F12)
2. Go to Console tab
3. Try to register
4. Look for errors (red text)
5. Check Network tab for failed requests

### Step 3: Test with HTML File
1. Open `test-registration.html` in browser
2. Fill in the form
3. Click Register
4. Check console for errors

### Step 4: Verify Environment
```bash
# Check if backend is running
curl http://localhost:5000/api/health

# Check if frontend is accessible
# Open http://localhost:5173 in browser
```

## Quick Fixes

### Fix 1: Restart Everything
```bash
# Kill all Node processes
# Then restart:

# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
npm run dev
```

### Fix 2: Clear Browser Cache
1. Press Ctrl+Shift+Delete
2. Clear cached images and files
3. Reload page (Ctrl+F5)

### Fix 3: Clear LocalStorage
1. Open browser console (F12)
2. Go to Application tab
3. Click "Local Storage"
4. Right-click and "Clear"
5. Reload page

### Fix 4: Check .env File
Ensure `backend/.env` contains:
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
```

## Error Messages & Solutions

### "Email already exists"
**Cause**: Email is already registered
**Solution**: Use a different email or login with existing account

### "Password must be at least 6 characters"
**Cause**: Password too short
**Solution**: Use a password with 6+ characters

### "Passwords do not match"
**Cause**: Password and Confirm Password fields don't match
**Solution**: Ensure both password fields have the same value

### "Failed to fetch"
**Cause**: Cannot connect to backend
**Solution**: 
1. Ensure backend is running
2. Check backend URL in `src/contexts/AuthContext.tsx` (should be `http://localhost:5000/api`)

### "Network Error"
**Cause**: Backend not accessible
**Solution**: Restart backend server

## Verification Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173/5174
- [ ] MongoDB connected (check backend logs)
- [ ] No errors in browser console
- [ ] All form fields filled correctly
- [ ] Password is 6+ characters
- [ ] Passwords match
- [ ] Email format is valid
- [ ] Backend .env file exists
- [ ] MONGODB_URI is set

## Test Registration Data

Use this test data to verify:
```
Name: John Doe
Email: john.doe@example.com
Phone: +91 9876543210
Password: password123
Confirm Password: password123
Role: Customer
```

## Still Not Working?

### Check Backend Logs
Look at the terminal where backend is running for error messages

### Check Browser Network Tab
1. Open DevTools (F12)
2. Go to Network tab
3. Try to register
4. Click on the `/auth/register` request
5. Check:
   - Request URL
   - Request Headers
   - Request Payload
   - Response

### Enable Detailed Logging
Add console.log to `src/contexts/AuthContext.tsx`:
```typescript
const register = async (userData: Partial<User> & { password: string }) => {
  console.log('Registering user:', userData);
  const response = await fetch(`${API_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });
  console.log('Response status:', response.status);
  // ... rest of code
};
```

## Contact Information

If you're still having issues, please provide:
1. Error message from browser console
2. Error message from backend logs
3. Screenshot of the registration form
4. Network tab screenshot showing the failed request

## Success Indicators

When registration works, you should see:
1. No errors in console
2. Automatic redirect to dashboard
3. User info displayed in navbar
4. Backend logs show "POST /api/auth/register 201"

---

**Backend Status**: ✅ Working (confirmed via API test)
**Next Step**: Check frontend browser console for specific error message

# Login Troubleshooting Guide

## Issue: Unable to login with registered Gmail and password

### Quick Diagnosis Steps

Run these commands to diagnose the issue:

#### 1. Check if Backend is Running
```powershell
# Check if port 5000 is in use
netstat -ano | findstr :5000
```

If nothing appears, the backend is **NOT running**.

#### 2. Start the Backend Server
```powershell
cd backend
npm run dev
```

Expected output:
```
Server running on http://localhost:5000
MongoDB connected
```

#### 3. Test Login with PowerShell Script
```powershell
.\test-login.ps1
```

This script will:
- Check if backend is running
- Test login with your credentials
- Provide detailed error messages
- Offer to register if account doesn't exist

---

## Common Issues and Solutions

### Issue 1: Backend Not Running
**Symptoms:**
- Login button does nothing or shows network error
- Browser console shows "Failed to fetch" or "ERR_CONNECTION_REFUSED"

**Solution:**
```powershell
cd backend
npm run dev
```

---

### Issue 2: User Not Registered
**Symptoms:**
- Error: "Invalid email or password"
- Status Code: 401

**Possible Causes:**
1. Account was never registered
2. Email was typed differently during registration
3. Database was cleared/reset

**Solution:**
Register the account first:
```powershell
# Option 1: Use the web interface
# Navigate to http://localhost:5173/register

# Option 2: Use PowerShell to register
$body = @{
    name = "Your Name"
    email = "your.email@gmail.com"
    phone = "+91 9876543210"
    password = "yourpassword"
    role = "customer"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

### Issue 3: Wrong Password
**Symptoms:**
- Error: "Invalid email or password"
- Status Code: 401
- Account exists but password doesn't match

**Important Notes:**
- Passwords are **case-sensitive**
- Passwords must be at least 6 characters
- No spaces before or after password

**Solution:**
1. Double-check your password
2. If forgotten, you'll need to register a new account (password reset not implemented yet)

---

### Issue 4: Email Case Mismatch
**Note:** Emails are automatically converted to lowercase in the database.

**Example:**
- Registered with: `Test@Gmail.com`
- Stored as: `test@gmail.com`
- Login with: `Test@Gmail.com` ✓ (will work)
- Login with: `test@gmail.com` ✓ (will work)

This should NOT cause issues, but good to know.

---

### Issue 5: MongoDB Connection Error
**Symptoms:**
- Backend starts but shows MongoDB connection error
- Error: "MONGODB_URI is not set" or "Failed to connect to MongoDB"

**Solution:**
1. Check if `.env` file exists in `backend/` directory
2. Verify `MONGODB_URI` is set correctly
3. Check MongoDB Atlas IP whitelist (if using Atlas)

Create `.env` file in `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/golddb
JWT_SECRET=your-secret-key-change-in-production
```

---

### Issue 6: Password Hashing Issue
**Symptoms:**
- Registered successfully but can't login
- Password comparison always fails

**Diagnosis:**
Check if bcrypt is working properly:

```powershell
# In backend directory
npm list bcryptjs
```

Should show: `bcryptjs@2.4.3` or similar

**Solution:**
```powershell
cd backend
npm install bcryptjs
npm run dev
```

---

## Detailed Login Flow

### What Happens When You Login:

1. **Frontend** (`LoginForm.tsx`):
   - Collects email and password
   - Calls `login(email, password)` from AuthContext
   - Shows loading state

2. **AuthContext** (`AuthContext.tsx`):
   - Sends POST request to `http://localhost:5000/api/auth/login`
   - Body: `{ email, password }`
   - Expects: `{ token, user }` response

3. **Backend** (`auth.controller.ts`):
   - Receives email and password
   - Converts email to lowercase
   - Finds user in MongoDB: `User.findOne({ email: email.toLowerCase() })`
   - If user not found → 401 "Invalid email or password"
   - Compares password using bcrypt: `user.comparePassword(password)`
   - If password wrong → 401 "Invalid email or password"
   - If valid → generates JWT token and returns user data

4. **User Model** (`User.ts`):
   - Password is hashed before saving (bcrypt with 10 salt rounds)
   - `comparePassword()` method compares plain text with hashed password

---

## Testing Checklist

- [ ] Backend server is running on port 5000
- [ ] MongoDB is connected (check backend console)
- [ ] Account is registered in database
- [ ] Email is correct (case doesn't matter)
- [ ] Password is correct (case DOES matter)
- [ ] Password is at least 6 characters
- [ ] No network/CORS errors in browser console
- [ ] Frontend is running on port 5173

---

## Manual Database Check

If you have access to MongoDB, check if user exists:

```javascript
// In MongoDB shell or Compass
db.users.findOne({ email: "your.email@gmail.com" })
```

Should return a user document with:
- `_id`
- `email` (lowercase)
- `password` (hashed, starts with $2a$ or $2b$)
- `name`
- `role`
- `phone`
- `kycStatus`

---

## Debug Mode

Add console logs to see what's happening:

### Frontend (`AuthContext.tsx`):
```typescript
const login = async (email: string, password: string) => {
  console.log('Attempting login with:', email); // Add this
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });
  
  console.log('Response status:', response.status); // Add this
  
  if (!response.ok) {
    const error = await response.json();
    console.error('Login error:', error); // Add this
    throw new Error(error.message || 'Login failed');
  }
  // ...
};
```

### Backend (`auth.controller.ts`):
Already has console.error for errors. Check backend terminal for error messages.

---

## Quick Fix Commands

```powershell
# 1. Ensure backend is running
cd backend
npm run dev

# 2. In another terminal, test the login
.\test-login.ps1

# 3. If registration needed
# Navigate to http://localhost:5173/register
# OR use the test-login.ps1 script which offers to register
```

---

## Contact Points

If issue persists, check:
1. Backend terminal for error messages
2. Browser DevTools Console (F12) for frontend errors
3. Browser DevTools Network tab for failed requests
4. MongoDB connection status

---

## Demo Accounts

The app shows demo accounts in the UI, but these need to be registered first:
- customer@goldfinance.com / demo123
- staff@goldfinance.com / demo123
- admin@goldfinance.com / demo123

These are NOT pre-created in the database. You must register them first.

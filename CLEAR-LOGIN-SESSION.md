# Clear Login Session - Fix Auto-Login Issue

## Problem
When you open `http://localhost:5173`, it automatically goes to `/customer/dashboard` instead of showing the login page.

## Root Cause
You have a valid token and user data stored in the browser's localStorage from a previous login session. The app is correctly detecting this and automatically logging you in.

## Solution Options

### Option 1: Clear Browser Storage (Quick Fix)
Open your browser's Developer Tools and clear localStorage:

**Steps:**
1. Open `http://localhost:5173` in your browser
2. Press `F12` to open Developer Tools
3. Go to **Console** tab
4. Run these commands:
```javascript
localStorage.removeItem('token');
localStorage.removeItem('user');
location.reload();
```

**OR** Go to **Application** tab → **Local Storage** → `http://localhost:5173` → Clear all items

### Option 2: Add Logout Button (Recommended)
You already have a logout button in the Navbar. Just click it to log out properly.

### Option 3: Use Incognito/Private Window
Open the app in an incognito/private browsing window - it will start fresh without any stored data.

### Option 4: Add a Manual Logout Route
Create a quick logout script:

**PowerShell Script:**
```powershell
# clear-session.ps1
Write-Host "Open your browser and run this in the Console (F12):"
Write-Host ""
Write-Host "localStorage.clear(); location.reload();"
Write-Host ""
Write-Host "Or just click the Logout button in the app!"
```

## Understanding the Behavior

### This is CORRECT behavior:
- When you login, the app stores your token in localStorage
- When you refresh or reopen the app, it checks for the token
- If the token is valid, it automatically logs you in
- This is called "persistent authentication" and is a standard feature

### The app flow:
1. **First Visit (No Token)** → Shows Login Page
2. **After Login** → Stores token → Shows Dashboard
3. **Refresh/Reopen** → Checks token → If valid → Auto-login → Dashboard
4. **After Logout** → Clears token → Shows Login Page

## How to Test Fresh Login

### Method 1: Use Logout
1. Click your profile/name in the top-right corner
2. Click "Logout"
3. You'll be redirected to the login page
4. Now you can login again

### Method 2: Clear Storage
```javascript
// In browser console (F12)
localStorage.clear();
location.reload();
```

### Method 3: Different Browser/Incognito
- Open in a different browser
- Or use Incognito/Private mode
- You'll see the login page

## Verify Authentication is Working

### Test 1: Check if you're logged in
```javascript
// In browser console
console.log('Token:', localStorage.getItem('token'));
console.log('User:', localStorage.getItem('user'));
```

### Test 2: Logout and Login
1. Click Logout button
2. Should redirect to `/login`
3. Login with credentials
4. Should redirect to appropriate dashboard

### Test 3: Invalid Token
```javascript
// In browser console
localStorage.setItem('token', 'invalid-token');
location.reload();
// Should redirect to login page
```

## Expected Behavior by Role

### Customer Login:
- Redirects to `/customer/dashboard`

### Staff Login:
- Redirects to `/staff/dashboard`

### Admin Login:
- Redirects to `/admin/dashboard`

## If You Want to Disable Auto-Login (Not Recommended)

If you really want to disable persistent authentication, you can modify the AuthContext:

**NOT RECOMMENDED** - This will require users to login every time they refresh the page.

```typescript
// In src/contexts/AuthContext.tsx
useEffect(() => {
  // Comment out the auto-login check
  // const checkAuth = async () => { ... }
  // checkAuth();
  
  // Just set loading to false
  setLoading(false);
}, []);
```

## Summary

**The app is working correctly!** It's keeping you logged in, which is the expected behavior.

To see the login page again:
1. **Click Logout** (easiest)
2. **Clear localStorage** (for testing)
3. **Use Incognito mode** (for testing)

The authentication system is functioning as designed - it remembers your login session so you don't have to login every time you open the app.

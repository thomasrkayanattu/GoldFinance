# 🚀 Quick Start - Login Verification System

## 1️⃣ Create Test Data (30 seconds)
```bash
cd backend
node test-staff-verification.js
```
✅ Creates 2 staff users with pending verification

## 2️⃣ Start Backend (if not running)
```bash
cd backend
npm run dev
```

## 3️⃣ View in Admin Dashboard
1. Login as admin at http://localhost:5173
2. Go to Dashboard
3. Scroll to "Login Verifications" section
4. You'll see 2 pending staff members

## 4️⃣ Test Actions
- Click **Approve** → Status turns green
- Click **Reject** → Status turns red
- Click **Refresh** → Reloads data

## 📊 Useful Commands

### List pending verifications
```bash
node manage-verifications.js list
```

### Show statistics
```bash
node manage-verifications.js stats
```

### Reset all to pending (for testing)
```bash
node manage-verifications.js reset
```

### Approve all pending
```bash
node manage-verifications.js approve-all
```

### Clear all (set to approved)
```bash
node manage-verifications.js clear
```

## 🔍 What to Check

### Dashboard Stats Card
- "Login Verifications (Today)" should show count of pending staff

### Login Verifications Section
- Shows list of staff awaiting approval
- Displays: Name, Email, Method, Time, Status
- Has Approve/Reject buttons
- Shows "Pending: X" count in header

### After Approval/Rejection
- Status badge changes color
- Buttons become disabled
- Count decreases
- User can login (if approved) or is blocked (if rejected)

## 🎯 Expected Behavior

| Action | Result |
|--------|--------|
| Create staff user with `loginVerificationStatus: 'pending'` | Appears in dashboard |
| Admin clicks Approve | Status → 'approved', green badge |
| Admin clicks Reject | Status → 'rejected', red badge |
| No pending verifications | Shows empty state message |
| Click Refresh | Reloads data from server |

## 🐛 Troubleshooting

**Nothing showing?**
```bash
# Check if test users were created
node manage-verifications.js list

# If empty, run:
node test-staff-verification.js
```

**API errors?**
- Check backend is running on port 5000
- Check MongoDB is running
- Check browser console for errors

**Status not updating?**
- Check backend logs
- Click Refresh button
- Check Network tab in DevTools

## 📝 Test Credentials

**Test Staff 1:**
- Email: teststaff@example.com
- Password: staff123
- Status: Pending

**Test Staff 2:**
- Email: staffmember2@example.com
- Password: staff123
- Status: Pending

## ✨ Features Implemented

✅ Real-time data fetching from MongoDB  
✅ Approve/Reject functionality  
✅ Status badges (Pending/Approved/Rejected)  
✅ Time ago display (e.g., "2m ago")  
✅ Empty state handling  
✅ Refresh capability  
✅ Pending count display  
✅ Disabled buttons after action  
✅ Auto-refresh on action  

## 🔄 Reset Everything

To start fresh:
```bash
# Clear all verifications
node manage-verifications.js clear

# Create new test data
node test-staff-verification.js

# Check dashboard - should show 2 pending
```

## 📚 Full Documentation

See `LOGIN_VERIFICATION_SETUP.md` for complete details on:
- Architecture
- API endpoints
- Integration guide
- Security considerations
- Advanced features

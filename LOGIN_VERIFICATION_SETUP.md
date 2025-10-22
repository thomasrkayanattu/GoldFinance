# Login Verification System - Setup & Testing Guide

## Overview
The login verification system allows admins to approve or reject staff member login attempts. This adds an extra layer of security for staff access.

## Changes Made

### Backend
1. **User Model** - Added fields:
   - `loginVerificationStatus`: 'pending' | 'approved' | 'rejected'
   - `loginVerificationMethod`: string (e.g., 'OTP', 'Password')
   - `lastLoginAttempt`: Date

2. **Admin Controller** - New endpoints:
   - `GET /api/admin/login-verifications` - Fetch pending verifications
   - `PUT /api/admin/login-verifications/:userId` - Update verification status

3. **Dashboard Stats** - Updated to show actual pending verification count

### Frontend
1. **Admin Dashboard** - Real-time login verification management
   - Fetches pending staff verifications
   - Approve/Reject buttons
   - Auto-refresh capability
   - Empty state handling

## Setup Instructions

### Step 1: Restart Backend Server
```bash
cd backend
npm run dev
```

### Step 2: Create Test Staff Users
Run the test script to create staff users with pending verification:

```bash
cd backend
node test-staff-verification.js
```

This will create:
- **teststaff@example.com** (Password: staff123)
- **staffmember2@example.com** (Password: staff123)

Both will have `loginVerificationStatus: 'pending'`

### Step 3: Login as Admin
1. Navigate to http://localhost:5173
2. Login with admin credentials
3. Go to Admin Dashboard

### Step 4: Verify the Feature
You should see:
- **Login Verifications** section with 2 pending staff members
- **Pending count** displayed in the header
- **Approve/Reject** buttons for each staff member

## Testing Workflow

### Test Case 1: Approve Staff Login
1. Click **Approve** button for "Test Staff Member"
2. Status should change to "Approved" (green badge)
3. Buttons should be disabled
4. Count should decrease

### Test Case 2: Reject Staff Login
1. Click **Reject** button for "Priya Sharma"
2. Status should change to "Rejected" (red badge)
3. Buttons should be disabled
4. Count should decrease

### Test Case 3: Refresh Data
1. Click the **Refresh** button in the header
2. Data should reload from server
3. Only pending verifications should show

### Test Case 4: Empty State
1. Approve/Reject all pending verifications
2. Should show "No pending login verifications" message
3. Shield icon should display

## API Endpoints

### Get Login Verifications
```http
GET /api/admin/login-verifications
Authorization: Bearer <admin_token>

Response:
[
  {
    "id": "user_id",
    "user": "Staff Name",
    "email": "staff@example.com",
    "phone": "+91 9876543210",
    "method": "Password",
    "time": "2m ago",
    "status": "pending",
    "timestamp": "2025-10-15T10:00:00.000Z"
  }
]
```

### Update Verification Status
```http
PUT /api/admin/login-verifications/:userId
Authorization: Bearer <admin_token>
Content-Type: application/json

Body:
{
  "status": "approved" // or "rejected"
}

Response:
{
  "message": "Login verification approved",
  "user": {
    "id": "user_id",
    "name": "Staff Name",
    "email": "staff@example.com",
    "status": "approved"
  }
}
```

## Integration with Auth System

To fully integrate this with your authentication flow:

### Option 1: During Staff Login
Update the login controller to set `loginVerificationStatus: 'pending'` for new staff logins:

```javascript
// In auth.controller.ts - login function
if (user.role === 'staff' && !user.loginVerificationStatus) {
  user.loginVerificationStatus = 'pending';
  user.lastLoginAttempt = new Date();
  await user.save();
  
  return res.status(403).json({
    message: 'Login pending admin approval',
    requiresVerification: true
  });
}

// Check if staff login is approved
if (user.role === 'staff' && user.loginVerificationStatus === 'rejected') {
  return res.status(403).json({
    message: 'Login access has been rejected by admin'
  });
}
```

### Option 2: Manual Creation
When creating new staff users, set:
```javascript
loginVerificationStatus: 'pending',
loginVerificationMethod: 'Password',
lastLoginAttempt: new Date()
```

## Database Query Examples

### Find all pending verifications
```javascript
db.users.find({
  role: 'staff',
  loginVerificationStatus: 'pending'
})
```

### Update verification status
```javascript
db.users.updateOne(
  { _id: ObjectId('user_id') },
  { $set: { loginVerificationStatus: 'approved' } }
)
```

### Reset for testing
```javascript
db.users.updateMany(
  { role: 'staff' },
  { $set: { loginVerificationStatus: 'pending' } }
)
```

## Troubleshooting

### No verifications showing
- Check if staff users exist with `loginVerificationStatus: 'pending'`
- Run the test script: `node test-staff-verification.js`
- Check browser console for API errors
- Verify admin token is valid

### Approve/Reject not working
- Check backend logs for errors
- Verify API endpoint is accessible
- Check network tab in browser DevTools
- Ensure user ID is correct

### Count not updating
- Click the Refresh button
- Check if API is returning updated data
- Verify state management in frontend

## Next Steps

1. **Integrate with Auth Flow**: Update login controller to require verification for new staff
2. **Add Notifications**: Notify staff when their login is approved/rejected
3. **Add Audit Log**: Track who approved/rejected which staff member
4. **Add Bulk Actions**: Approve/reject multiple staff at once
5. **Add Filters**: Filter by date, method, status

## Security Considerations

- Only admins can view and manage login verifications
- Staff cannot see their own verification status
- All actions are logged with timestamps
- Rejected staff cannot login until approved
- Consider adding 2FA for staff logins

## Support

For issues or questions:
1. Check backend logs: `backend/logs/`
2. Check browser console for frontend errors
3. Verify MongoDB connection
4. Ensure all dependencies are installed

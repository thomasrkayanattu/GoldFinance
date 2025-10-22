# Staff Registration Approval Flow - Implementation Summary

## Overview
Implemented a complete staff registration approval workflow where staff members require admin approval before they can login to the system.

## Flow Description

### 1. Staff Registration
- When a user registers with role "staff", their account is created with `staffApprovalStatus: 'pending'`
- Staff users receive a success message: "Registration successful. Your account is pending admin approval. You will be able to login once approved."
- Staff users are NOT automatically logged in after registration (unlike customers)

### 2. Staff Login Attempt
- When a staff member tries to login:
  - If `staffApprovalStatus === 'pending'`: Login is blocked with message "Your staff account is pending admin approval. Please wait for approval before logging in."
  - If `staffApprovalStatus === 'rejected'`: Login is blocked with message "Your staff account has been rejected by the admin. Please contact support."
  - If `staffApprovalStatus === 'approved'`: Login proceeds normally

### 3. Admin Dashboard - Staff Approvals
- New section "Staff Registration Approvals" added to admin dashboard
- Shows all pending and rejected staff registrations
- Displays:
  - Staff name and email
  - Phone number
  - Registration time
  - Current status (Pending/Approved/Rejected)
- Actions available:
  - **Approve** button: Sets `staffApprovalStatus` to 'approved', allowing staff to login
  - **Reject** button: Sets `staffApprovalStatus` to 'rejected', blocking staff login
  - **Refresh** button: Reloads the staff registration list

### 4. Dashboard Statistics
- "Pending Admin Approvals" count now includes pending staff registrations
- This appears in the dashboard stats card

## Technical Implementation

### Backend Changes

#### 1. User Model (`backend/src/models/User.ts`)
- Added `StaffApprovalStatus` type: `'pending' | 'approved' | 'rejected'`
- Added `staffApprovalStatus` field to User interface and schema

#### 2. Auth Controller (`backend/src/controllers/auth.controller.ts`)
- **Registration**: Sets `staffApprovalStatus: 'pending'` for staff registrations
- **Login**: Checks staff approval status and blocks login if not approved
- Returns appropriate error messages based on approval status

#### 3. Admin Controller (`backend/src/controllers/admin.controller.ts`)
- Added `getStaffRegistrations()`: Fetches all staff with pending/rejected status
- Added `updateStaffApproval()`: Updates staff approval status (approve/reject)
- Updated `getDashboardStats()`: Includes pending staff registrations in approval count

#### 4. Admin Routes (`backend/src/routes/admin.route.ts`)
- Added `GET /api/admin/staff-registrations`: Get pending staff registrations
- Added `PUT /api/admin/staff-registrations/:userId`: Update staff approval status

### Frontend Changes

#### 1. Admin Dashboard (`src/components/Admin/Dashboard.tsx`)
- Added `StaffRegistration` interface
- Added state for `staffRegistrations`
- Added `fetchStaffRegistrations()` function
- Added `updateStaffRegistration()` function
- Added new UI section "Staff Registration Approvals" with:
  - List of pending staff registrations
  - Approve/Reject buttons for each registration
  - Status badges (Pending/Approved/Rejected)
  - Refresh functionality

#### 2. Registration Page (`src/pages/auth/RegisterPage.tsx`)
- Added success message state
- Shows green success banner for staff registrations
- Message: "Registration successful! Your account is pending admin approval. You will be able to login once approved."

#### 3. Auth Context (`src/contexts/AuthContext.tsx`)
- Modified `register()` function to NOT auto-login staff users
- Only customers and admins are auto-logged in after registration

## API Endpoints

### Staff Registration Approval Endpoints
```
GET  /api/admin/staff-registrations
PUT  /api/admin/staff-registrations/:userId
```

**Request Body for PUT:**
```json
{
  "status": "approved" | "rejected"
}
```

**Response:**
```json
{
  "message": "Staff registration approved/rejected",
  "user": {
    "id": "userId",
    "name": "Staff Name",
    "email": "staff@example.com",
    "status": "approved"
  }
}
```

## User Experience

### For Staff Members:
1. Register with role "staff"
2. See success message about pending approval
3. Cannot login until approved
4. Receive clear error message if trying to login while pending
5. Can login normally once approved by admin

### For Admins:
1. See pending staff registrations in dashboard
2. View staff details (name, email, phone, registration time)
3. Approve or reject staff registrations with one click
4. See updated counts in dashboard statistics
5. Refresh list to see latest registrations

## Database Schema Changes

### User Collection
```typescript
{
  // ... existing fields
  staffApprovalStatus?: 'pending' | 'approved' | 'rejected'
}
```

## Testing Checklist

- [ ] Staff registration creates account with pending status
- [ ] Staff cannot login while pending approval
- [ ] Staff receives appropriate error message on login attempt
- [ ] Admin can see pending staff registrations in dashboard
- [ ] Admin can approve staff registration
- [ ] Approved staff can login successfully
- [ ] Admin can reject staff registration
- [ ] Rejected staff cannot login and see rejection message
- [ ] Dashboard stats include pending staff count
- [ ] Customer registration still works normally (auto-login)

## Notes

- Customer registrations are NOT affected by this flow
- Only staff role requires admin approval
- Admin accounts (admin@gmail.com) bypass this approval process
- The approval status is separate from login verification status
- Pending staff registrations count towards "Pending Admin Approvals" metric

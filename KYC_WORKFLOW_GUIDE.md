# KYC Workflow & Notification System - Complete Guide

## 🎯 Overview

A complete KYC verification workflow has been implemented with real-time notifications. Customers must complete and get their KYC approved by staff before they can apply for loans.

## ✅ What's Been Implemented

### Backend Features

1. **Notification System**
   - ✅ Notification model with MongoDB
   - ✅ Notification controller with CRUD operations
   - ✅ Notification routes (`/api/notifications`)
   - ✅ Real-time notification creation on KYC/Loan actions

2. **KYC Workflow**
   - ✅ KYC approval updates user's `kycStatus` to `verified`
   - ✅ KYC rejection updates user's `kycStatus` to `rejected`
   - ✅ Notifications sent on approve/reject with details
   - ✅ User model tracks KYC status

3. **Loan Application Protection**
   - ✅ Loan submission checks user's KYC status
   - ✅ Blocks loan application if KYC not verified
   - ✅ Returns detailed error messages with KYC status
   - ✅ Notifications sent on loan approve/reject

### Frontend Features

1. **Notification Bell Component**
   - ✅ Real-time notification display in navbar
   - ✅ Unread count badge
   - ✅ Dropdown with notification list
   - ✅ Mark as read functionality
   - ✅ Mark all as read
   - ✅ Auto-refresh every 30 seconds
   - ✅ Beautiful UI with icons and colors

2. **KYC Status Checks**
   - ✅ Apply Loan page checks KYC status
   - ✅ Shows appropriate messages based on status
   - ✅ Blocks loan application if KYC not verified
   - ✅ Provides clear next steps

3. **User Experience**
   - ✅ Visual indicators for KYC status
   - ✅ Helpful error messages
   - ✅ Links to KYC page for resubmission
   - ✅ Notification icons (✅ ❌ ⚠️ ℹ️)

## 🔄 Complete Workflow

### Step 1: Customer Registration
```
1. Customer registers account
2. Initial KYC status: "pending"
3. Customer redirected to dashboard
```

### Step 2: KYC Submission
```
1. Customer navigates to KYC page
2. Fills in KYC form:
   - Full Name
   - PAN Number
   - Aadhaar Number
   - Address
3. Submits KYC
4. Status remains "pending" until staff review
```

### Step 3: Staff Review (KYC Verification)
```
1. Staff logs in
2. Navigates to KYC Verification page
3. Views pending KYC requests
4. Reviews customer information

Option A - APPROVE:
5a. Clicks "Approve" button
6a. KYC status → "approved" in KycRequest
7a. User's kycStatus → "verified" in User model
8a. Notification sent to customer:
    Title: "KYC Approved! 🎉"
    Message: "Your KYC verification has been approved. You can now apply for loans."
    Type: success

Option B - REJECT:
5b. Enters rejection reason
6b. Clicks "Reject" button
7b. KYC status → "rejected" in KycRequest
8b. User's kycStatus → "rejected" in User model
9b. Notification sent to customer:
    Title: "KYC Rejected"
    Message: "Your KYC verification has been rejected. Reason: [reason]. Please resubmit..."
    Type: error
```

### Step 4: Customer Receives Notification
```
1. Notification bell shows unread count
2. Customer clicks bell icon
3. Sees notification with details
4. Clicks notification to mark as read

If APPROVED:
5a. Customer can now apply for loans
6a. "Apply Loan" button becomes active

If REJECTED:
5b. Customer sees rejection reason
6b. Can resubmit KYC with correct information
7b. Must wait for re-approval
```

### Step 5: Loan Application (Only if KYC Verified)
```
1. Customer navigates to Apply Loan page
2. System checks KYC status:

If kycStatus === "verified":
3a. Loan application form displayed
4a. Customer fills and submits
5a. Loan created with status "pending"

If kycStatus === "pending":
3b. Shows message: "KYC Verification Pending"
4b. Explains waiting for staff approval
5b. Cannot apply for loan

If kycStatus === "rejected":
3c. Shows message: "KYC Verification Rejected"
4c. Shows link to resubmit KYC
5c. Cannot apply for loan

If kycStatus === undefined/null:
3d. Shows message: "KYC Verification Required"
4d. Shows link to complete KYC
5d. Cannot apply for loan
```

### Step 6: Loan Approval/Rejection
```
1. Staff reviews loan application

Option A - APPROVE:
2a. Clicks "Approve" button
3a. Loan status → "approved"
4a. Notification sent to customer:
    Title: "Loan Approved! 🎉"
    Message: "Your loan application for ₹[amount] has been approved."
    Type: success

Option B - REJECT:
2b. Enters rejection reason
3b. Clicks "Reject" button
4b. Loan status → "rejected"
5b. Notification sent to customer:
    Title: "Loan Rejected"
    Message: "Your loan application for ₹[amount] has been rejected. Reason: [reason]"
    Type: error
```

## 📊 Database Schema

### User Model
```javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  role: String (customer|staff|admin),
  phone: String,
  kycStatus: String (pending|verified|rejected), // ← KEY FIELD
  createdAt: Date,
  updatedAt: Date
}
```

### KYC Request Model
```javascript
{
  _id: ObjectId,
  customerId: String (User._id),
  fullName: String,
  panNumber: String,
  aadhaarNumber: String,
  address: String,
  status: String (pending|approved|rejected),
  rejectionReason: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

### Notification Model
```javascript
{
  _id: ObjectId,
  userId: String (User._id),
  title: String,
  message: String,
  type: String (info|success|warning|error),
  read: Boolean (default: false),
  relatedId: String (KYC or Loan _id),
  relatedType: String (kyc|loan),
  createdAt: Date,
  updatedAt: Date
}
```

### Loan Request Model
```javascript
{
  _id: ObjectId,
  customerId: String (User._id),
  amount: Number,
  purpose: String,
  collateralType: String,
  goldDetails: Object,
  status: String (pending|approved|rejected),
  rejectionReason: String (optional),
  createdAt: Date,
  updatedAt: Date
}
```

## 🔌 API Endpoints

### Notifications
```
GET    /api/notifications              - Get user's notifications
GET    /api/notifications/unread-count - Get unread count
PUT    /api/notifications/:id/read     - Mark notification as read
PUT    /api/notifications/mark-all-read - Mark all as read
DELETE /api/notifications/:id          - Delete notification
```

### KYC (Updated)
```
POST   /api/kyc/submit                 - Submit KYC (customer)
GET    /api/kyc/me                     - Get own KYC (customer)
GET    /api/kyc                        - List all KYC (staff)
POST   /api/kyc/:id/approve            - Approve KYC (staff) → Sends notification
POST   /api/kyc/:id/reject             - Reject KYC (staff) → Sends notification
```

### Loans (Updated)
```
POST   /api/loans/submit               - Submit loan (customer) → Checks KYC status
GET    /api/loans/me                   - Get own loans (customer)
GET    /api/loans                      - List all loans (staff)
POST   /api/loans/:id/approve          - Approve loan (staff) → Sends notification
POST   /api/loans/:id/reject           - Reject loan (staff) → Sends notification
```

## 🎨 UI Components

### Notification Bell
**Location**: Navbar (top right)
**Features**:
- Shows unread count badge
- Dropdown with recent notifications
- Click to mark as read
- "Mark all as read" button
- Auto-refresh every 30 seconds
- Color-coded by type (success=green, error=red, etc.)

### KYC Status Messages
**Location**: Apply Loan Page
**Variants**:

1. **Pending** (Yellow/Blue theme)
   - Clock icon
   - "KYC Verification Pending"
   - Explanation of waiting period
   - No action button (just wait)

2. **Rejected** (Red theme)
   - Warning icon
   - "KYC Verification Rejected"
   - Check notifications for reason
   - "Resubmit KYC" button → Links to KYC page

3. **Not Submitted** (Gray theme)
   - Warning icon
   - "KYC Verification Required"
   - "Complete KYC" button → Links to KYC page

4. **Verified** (Green - implicit)
   - No blocking message
   - Loan application form displayed
   - Can proceed with loan

## 🧪 Testing the Workflow

### Test Scenario 1: Happy Path (KYC Approved)

1. **Register as Customer**
   ```
   Email: customer1@test.com
   Password: password123
   Role: customer
   ```

2. **Submit KYC**
   - Go to KYC page
   - Fill in details
   - Submit

3. **Login as Staff**
   ```
   Email: staff@test.com
   Password: password123
   Role: staff
   ```

4. **Approve KYC**
   - Go to KYC Verification page
   - Find customer1's KYC
   - Click "Approve"

5. **Login as Customer Again**
   - Check notification bell (should show 1 unread)
   - Click bell, see "KYC Approved! 🎉"
   - Click notification to mark as read

6. **Apply for Loan**
   - Go to Apply Loan page
   - Should see loan application form (not blocked)
   - Fill and submit loan

7. **Staff Approves Loan**
   - Login as staff
   - Go to Loan Approval page
   - Approve the loan

8. **Customer Gets Notification**
   - Check notification bell
   - See "Loan Approved! 🎉"

### Test Scenario 2: KYC Rejected

1. **Register as Customer**
   ```
   Email: customer2@test.com
   ```

2. **Submit KYC**

3. **Staff Rejects KYC**
   - Reason: "Invalid PAN number format"

4. **Customer Checks Notifications**
   - Sees "KYC Rejected"
   - Reads rejection reason

5. **Try to Apply for Loan**
   - Goes to Apply Loan page
   - Sees blocking message
   - "KYC Verification Rejected"
   - Cannot proceed

6. **Resubmit KYC**
   - Clicks "Resubmit KYC" button
   - Fixes PAN number
   - Submits again

7. **Staff Approves**
   - Now customer can apply for loans

### Test Scenario 3: Loan Without KYC

1. **Register as Customer**
   ```
   Email: customer3@test.com
   ```

2. **Skip KYC, Try to Apply Loan**
   - Go to Apply Loan page
   - Sees blocking message
   - "KYC Verification Required"
   - Cannot proceed

3. **Complete KYC**
   - Click "Complete KYC" button
   - Fill and submit

4. **Wait for Approval**
   - Try to apply for loan again
   - Sees "KYC Verification Pending"
   - Still cannot proceed

5. **After Staff Approval**
   - Gets notification
   - Can now apply for loans

## 🚀 How to Run

### Start Backend
```bash
cd backend
npm run dev
```
Backend runs on: http://localhost:5000

### Start Frontend
```bash
npm run dev
```
Frontend runs on: http://localhost:5173

## 📝 Key Features Summary

### For Customers
- ✅ Must complete KYC before applying for loans
- ✅ Real-time notifications for KYC status
- ✅ Real-time notifications for loan status
- ✅ Clear messages explaining why they can't apply
- ✅ Easy navigation to KYC page
- ✅ Visual indicators for all statuses

### For Staff
- ✅ Can approve/reject KYC requests
- ✅ Can approve/reject loan applications
- ✅ Customers automatically notified
- ✅ User KYC status automatically updated
- ✅ Clear workflow for verification

### System Benefits
- ✅ Enforced KYC verification before loans
- ✅ Automated notification system
- ✅ No manual notification needed
- ✅ Real-time updates
- ✅ Audit trail (all actions tracked)
- ✅ User-friendly error messages

## 🔐 Security & Validation

1. **KYC Status Check**
   - Checked at API level (backend)
   - Checked at UI level (frontend)
   - Cannot bypass by direct API calls

2. **Notifications**
   - Only sent to relevant user
   - Cannot read other users' notifications
   - Authenticated endpoints only

3. **Role-Based Access**
   - Only staff can approve/reject
   - Only customers can submit
   - Proper authorization checks

## 📊 Notification Types

| Type | Icon | Color | Use Case |
|------|------|-------|----------|
| success | ✅ | Green | KYC approved, Loan approved |
| error | ❌ | Red | KYC rejected, Loan rejected |
| warning | ⚠️ | Yellow | Important updates |
| info | ℹ️ | Blue | General information |

## 🎯 Success Indicators

When everything is working:

1. ✅ Notification bell appears in navbar
2. ✅ Unread count shows on bell
3. ✅ Clicking bell shows notifications
4. ✅ KYC approval sends notification
5. ✅ KYC rejection sends notification
6. ✅ Loan blocked if KYC not verified
7. ✅ Loan allowed if KYC verified
8. ✅ Loan approval sends notification
9. ✅ Loan rejection sends notification
10. ✅ User's kycStatus updates correctly

## 🐛 Troubleshooting

### Notifications Not Showing
- Check backend is running
- Check notification API endpoint: `GET /api/notifications`
- Check browser console for errors
- Verify token is valid

### KYC Status Not Updating
- Check staff approved/rejected successfully
- Check User model in MongoDB
- Verify `kycStatus` field is updated

### Loan Still Blocked After KYC Approval
- Refresh the page
- Check user's kycStatus in database
- Verify AuthContext has latest user data
- Try logging out and back in

### Notification Bell Not Updating
- Wait 30 seconds for auto-refresh
- Manually refresh the page
- Check network tab for API calls

---

**The complete KYC workflow with notifications is now fully functional!** 🎉

Customers must complete KYC → Staff approves → Customer gets notified → Customer can apply for loans → Staff approves loan → Customer gets notified.

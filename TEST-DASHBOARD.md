# Testing the Updated Customer Dashboard

## Quick Test Guide

### Prerequisites
✅ Backend running on port 5000  
✅ Frontend running on port 5173  
✅ MongoDB connected  

---

## Test 1: New Customer Dashboard (No Loans)

### Steps:
1. **Register a new customer account:**
   - Go to: http://localhost:5173/register
   - Fill in details:
     - Name: Test Customer
     - Email: testcustomer@example.com
     - Phone: +91 9876543210
     - Password: password123
     - Role: Customer
   - Click "Create Account"

2. **View Dashboard:**
   - You should be automatically redirected to the dashboard
   - Or navigate to: http://localhost:5173

### Expected Results:
- ✅ Welcome message: "Welcome back, Test Customer!"
- ✅ **Stats Display:**
  - Total Gold Value: ₹0
  - Active Loans: 0
  - Outstanding Amount: ₹0
  - Digital Gold Wallet: ₹0
- ✅ **Recent Loan Applications:**
  - Shows: "No loan applications yet"
  - Message: "Apply for your first loan to get started!"
- ✅ **Quick Actions:**
  - Three buttons visible:
    - Add Gold Item
    - Apply for Loan
    - Buy Digital Gold

---

## Test 2: Customer with Pending Loan

### Steps:
1. **Login as the customer** (from Test 1)

2. **Complete KYC** (if prompted):
   - Upload required documents
   - Wait for staff approval (or skip to next test)

3. **Apply for a Loan:**
   - Click "Apply for Loan" button
   - Fill in loan details:
     - Amount: 50000
     - Purpose: Business
     - Collateral Type: Gold
     - Gold Details: 50 grams, 22 karat
   - Submit application

4. **Return to Dashboard:**
   - Click on "Dashboard" in navigation

### Expected Results:
- ✅ **Stats Display:**
  - Total Gold Value: ₹0
  - Active Loans: 0 (not approved yet)
  - Outstanding Amount: ₹0
  - Digital Gold Wallet: ₹0
- ✅ **Recent Loan Applications:**
  - Shows 1 loan application
  - Type: "Loan Application"
  - Amount: ₹50,000
  - Status: "Pending" (yellow badge)
  - Date: Today's date

---

## Test 3: Customer with Approved Loan

### Steps:
1. **Login as Staff:**
   - Logout from customer account
   - Login with staff credentials:
     - Email: staff@goldfinance.com
     - Password: demo123 (if registered)

2. **Approve the Loan:**
   - Go to Loan Management
   - Find the pending loan (₹50,000)
   - Click "Approve"
   - Fill in appointment details:
     - Date: 2025-10-05
     - Time: 10:00 AM
     - Location: Main Branch, 123 Gold Street
     - Instructions: Please bring original documents and gold items
   - Submit approval

3. **Login as Customer:**
   - Logout from staff account
   - Login as the customer again

4. **View Dashboard:**

### Expected Results:
- ✅ **Stats Display:**
  - Total Gold Value: ₹0
  - Active Loans: 1 ✨
  - Outstanding Amount: ₹50,000 ✨
  - Digital Gold Wallet: ₹0

- ✅ **Approved Loans Section (NEW!):**
  - 🎉 Celebration banner appears
  - Title: "Your Approved Loans - Appointment Details"
  - Loan card shows:
    - Amount: ₹50,000
    - Status: "Approved" (green badge)
    - **Appointment Details:**
      - Date: 2025-10-05
      - Time: 10:00 AM
      - Location: Main Branch, 123 Gold Street
      - Instructions: Please bring original documents and gold items

- ✅ **Recent Loan Applications:**
  - Shows 1 loan application
  - Type: "Loan Approved"
  - Amount: ₹50,000
  - Status: "Approved" (green badge)
  - Date: Application date

---

## Test 4: Customer with Multiple Loans

### Steps:
1. **Apply for another loan:**
   - Amount: 30000
   - Submit

2. **Staff approves second loan:**
   - Login as staff
   - Approve with different appointment details

3. **Login as customer and view dashboard:**

### Expected Results:
- ✅ **Stats Display:**
  - Active Loans: 2
  - Outstanding Amount: ₹80,000 (50,000 + 30,000)

- ✅ **Approved Loans Section:**
  - Shows 2 loan cards
  - Each with their own appointment details

- ✅ **Recent Loan Applications:**
  - Shows both loans
  - Most recent at the top

---

## Test 5: Customer with Rejected Loan

### Steps:
1. **Apply for a loan:**
   - Amount: 100000

2. **Staff rejects the loan:**
   - Login as staff
   - Reject with reason: "Insufficient collateral"

3. **Login as customer:**

### Expected Results:
- ✅ **Stats Display:**
  - Active Loans: 2 (only approved ones)
  - Outstanding Amount: ₹80,000 (only approved ones)

- ✅ **Recent Loan Applications:**
  - Shows rejected loan at top
  - Type: "Loan Rejected"
  - Amount: ₹1,00,000
  - Status: "Rejected" (red badge)

---

## Visual Verification Checklist

### Dashboard Layout:
- [ ] Welcome message with customer name
- [ ] Last login date displayed
- [ ] 4 stat cards in a row (responsive on mobile)
- [ ] Each stat card has:
  - [ ] Icon with colored background
  - [ ] Stat name
  - [ ] Stat value (₹ format for amounts)

### Approved Loans Section (when applicable):
- [ ] Green gradient background
- [ ] Celebration emoji (🎉)
- [ ] Clear title
- [ ] Loan cards with:
  - [ ] Large amount display
  - [ ] Green "Approved" badge
  - [ ] Blue appointment details box
  - [ ] All appointment info visible

### Recent Loan Applications:
- [ ] Section title
- [ ] Loading state when fetching
- [ ] Empty state when no loans
- [ ] Loan cards with:
  - [ ] Type and date on left
  - [ ] Amount and status on right
  - [ ] Correct color badges (green/red/yellow)

### Quick Actions:
- [ ] 3 action buttons
- [ ] Each with icon, title, and description
- [ ] Gradient backgrounds
- [ ] Hover effects work

---

## API Testing (Optional)

### Test API directly with PowerShell:

```powershell
# 1. Login and get token
$loginBody = @{
    email = "testcustomer@example.com"
    password = "password123"
} | ConvertTo-Json

$loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body $loginBody `
    -ContentType "application/json"

$token = ($loginResponse.Content | ConvertFrom-Json).token

# 2. Fetch loans
$headers = @{
    "Authorization" = "Bearer $token"
}

$loansResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/loans/my-loans" `
    -Headers $headers

$loansResponse.Content | ConvertFrom-Json | Format-List
```

---

## Troubleshooting

### Issue: Stats show "..." forever
**Cause:** API request failed or backend not running  
**Solution:** 
- Check backend is running
- Check browser console for errors
- Verify token is valid

### Issue: "No loan applications yet" but I applied
**Cause:** API endpoint not returning data  
**Solution:**
- Check backend logs
- Verify customer ID matches
- Check MongoDB for loan documents

### Issue: Appointment details not showing
**Cause:** Loan approved without appointment details  
**Solution:**
- Staff must provide appointment details when approving
- Check loan document in MongoDB has `appointmentDetails` field

### Issue: Stats not updating after loan approval
**Cause:** Dashboard not refetching data  
**Solution:**
- Refresh the page
- Or logout and login again
- Data fetches on component mount

---

## Browser Console Checks

Open DevTools (F12) and check:

### Console Tab:
- [ ] No errors related to API calls
- [ ] No "Failed to fetch loans" errors
- [ ] Token is being sent in requests

### Network Tab:
- [ ] Request to `/api/loans/my-loans` succeeds (200 status)
- [ ] Response contains loan array
- [ ] Authorization header is present

---

## Success Criteria

✅ Dashboard loads without errors  
✅ Stats display real data (not hardcoded)  
✅ Digital Gold Wallet shows ₹0  
✅ Active Loans count matches approved loans  
✅ Outstanding Amount is sum of approved loan amounts  
✅ Recent applications show correct status and colors  
✅ Approved loans section appears when applicable  
✅ Appointment details are clearly visible  
✅ Loading states work properly  
✅ Empty states show helpful messages  

---

## Next Steps After Testing

Once all tests pass:
1. ✅ Customer dashboard is fully functional
2. 🔄 Consider adding gold item tracking
3. 🔄 Implement digital gold wallet functionality
4. 🔄 Add EMI payment tracking
5. 🔄 Set up notifications for loan status changes

---

## Quick Commands

```powershell
# Start backend
cd backend
npm run dev

# Start frontend (new terminal)
cd ..
npm run dev

# Test login
.\test-login.ps1
```

---

**Dashboard is now ready for production use! 🎉**

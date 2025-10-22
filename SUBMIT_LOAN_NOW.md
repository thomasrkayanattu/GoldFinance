# 📝 HOW TO SUBMIT A LOAN - Step by Step

## ⚠️ IMPORTANT
You need to **SUBMIT A LOAN** first before it shows in "My Loans"!

## 🎯 Follow These Exact Steps:

### Step 1: Make Sure You're Logged In as Customer
1. Open browser: http://localhost:5173
2. Login with customer account
3. Make sure your KYC is **VERIFIED** (approved by staff)

### Step 2: Go to Loan Application Page
**Type this URL in browser:**
```
http://localhost:5173/customer/loan-application
```

### Step 3: Fill the Form
1. **Loan Amount**: Type `50000`
2. **Purpose**: Type `Business`
3. **Gold Weight**: Type `25` (optional)
4. **Gold Purity**: Select `22K` (optional)
5. **Description**: Type `Gold necklace` (optional)

### Step 4: Submit
Click the big yellow button: **"Submit Loan Application"**

### Step 5: Check My Loans
After submitting, you'll be redirected to "My Loans" page automatically.

You should see:
- Your loan application card
- Application Progress tracker
- Status: "Pending"

---

## 🔍 If You Don't See the Loan Application Page

### Option A: Check Your KYC Status
1. Go to: http://localhost:5173/customer/kyc
2. If it says "Pending" or "Rejected" → You cannot apply for loan
3. If it says "Approved" → You can apply

### Option B: Use Direct URL
Copy and paste this EXACT URL:
```
http://localhost:5173/customer/loan-application
```

---

## 🐛 Troubleshooting

### "My Loans shows empty"
**Reason**: You haven't submitted any loan yet!
**Solution**: Go to loan application page and submit a loan first

### "Can't access loan application page"
**Reason**: KYC not verified
**Solution**: 
1. Go to KYC page
2. If pending → Wait for staff approval
3. If rejected → Resubmit KYC
4. If not submitted → Submit KYC first

### "Form doesn't submit"
**Check**:
1. Loan amount is filled (required)
2. Purpose is filled (required)
3. Check browser console (F12) for errors

---

## ✅ Expected Flow

```
1. Customer submits loan
   ↓
2. Redirected to "My Loans" page
   ↓
3. See loan card with tracker
   ↓
4. Staff gets notification
   ↓
5. Staff approves with appointment
   ↓
6. Customer sees updated tracker
```

---

## 🎯 DO THIS NOW:

1. **Open**: http://localhost:5173/customer/loan-application
2. **Fill**: Amount (50000), Purpose (Business)
3. **Click**: Submit Loan Application
4. **Check**: My Loans page

**It will work!** 🚀

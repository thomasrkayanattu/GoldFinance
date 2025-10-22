# Payment Flow Testing Guide

## Prerequisites

1. **Backend server running** on `http://localhost:5000`
2. **Frontend running** on `http://localhost:5173` (or your dev port)
3. **User logged in** as a customer
4. **At least one loan** in "completed" status

## Setup Test Data

### Create a Completed Loan (if needed)

1. **Login as Customer**
2. **Apply for a loan** (if no loans exist)
3. **Login as Staff** and:
   - Approve the loan
   - Set appointment details
4. **Login as Staff again** and:
   - Complete the loan (mark as verified)
5. **Login back as Customer**

## Testing Steps

### Test 1: View Active Loan
1. Navigate to **"My Loans"** page
2. Verify you see a loan with **"Active"** status
3. Check that the loan card shows:
   - ✅ Original Amount
   - ✅ Remaining Balance (should equal original amount initially)
   - ✅ "Make Payment" button

### Test 2: Navigate to Payment Page
1. Click **"Make Payment"** button
2. Verify payment page opens with:
   - ✅ Loan amount displayed
   - ✅ EMI month number
   - ✅ Payment method options (UPI, Card, Net Banking, Wallet)
   - ✅ Blue gradient header
   - ✅ Security badge

### Test 3: UPI Payment
1. Select **UPI** payment method
2. Enter UPI ID: `test@upi`
3. Click **"Pay ₹X"** button
4. Wait for processing (2 seconds)
5. Verify receipt shows:
   - ✅ Success message with green header
   - ✅ Amount paid
   - ✅ Transaction ID (starts with "TXN")
   - ✅ Date and time
   - ✅ Payment method: "UPI"
   - ✅ EMI Month number
   - ✅ Success status badge

### Test 4: Card Payment
1. Return to My Loans and click **"Make Payment"** again
2. Select **Card** payment method
3. Enter card details:
   - Card Number: `4111 1111 1111 1111`
   - Name: `Test User`
   - Expiry: `12/25`
   - CVV: `123`
4. Click **"Pay"** button
5. Verify receipt displays correctly

### Test 5: Net Banking Payment
1. Make another payment
2. Select **Net Banking**
3. Choose a bank from dropdown (e.g., "HDFC Bank")
4. Complete payment
5. Verify receipt

### Test 6: Wallet Payment
1. Make another payment
2. Select **Wallet**
3. Choose a wallet (e.g., "Paytm")
4. Complete payment
5. Verify receipt

### Test 7: Verify Balance Updates
1. After each payment, click **"Done"** on receipt
2. Return to **"My Loans"** page
3. Verify:
   - ✅ Remaining Balance has decreased
   - ✅ Payment appears in Payment History
   - ✅ Payment History shows:
     - EMI month number
     - Date
     - Transaction ID
     - Amount
     - Payment method

### Test 8: Multiple Payments
1. Make **3-4 payments** using different methods
2. Verify:
   - ✅ Balance decreases with each payment
   - ✅ All payments appear in history
   - ✅ EMI month increments (1, 2, 3, 4...)
   - ✅ Each payment has unique transaction ID

### Test 9: Payment History Display
1. Check Payment History section shows:
   - ✅ All payments in chronological order
   - ✅ Green checkmark for each payment
   - ✅ Correct amounts
   - ✅ Correct dates
   - ✅ Transaction IDs
   - ✅ Payment methods

### Test 10: Cancel Payment
1. Click **"Make Payment"**
2. Click **"Cancel"** button
3. Verify:
   - ✅ Returns to My Loans page
   - ✅ No payment was processed
   - ✅ Balance unchanged

### Test 11: Close Payment Modal
1. Click **"Make Payment"**
2. Click **X** button in top-right corner
3. Verify modal closes without processing

### Test 12: Print Receipt
1. Make a payment
2. On receipt screen, click **"Print Receipt"**
3. Verify browser print dialog opens

## Expected Behavior

### After First Payment:
- Original Amount: ₹100,000
- Payment: ₹8,333 (assuming 12-month tenure)
- Remaining Balance: ₹91,667

### After Second Payment:
- Remaining Balance: ₹83,334

### Payment History Shows:
```
EMI Month 2
[Date]
TXN: [Transaction ID]
₹8,333
[PAYMENT METHOD]

EMI Month 1
[Date]
TXN: [Transaction ID]
₹8,333
[PAYMENT METHOD]
```

## Troubleshooting

### Payment Not Processing
- Check browser console for errors
- Verify backend is running
- Check network tab for API call to `/api/loans/payment`
- Ensure user is authenticated (token in localStorage)

### Balance Not Updating
- Check backend logs
- Verify loan has `remainingBalance` field
- Restart backend server if model was just updated

### Receipt Not Showing
- Check for JavaScript errors in console
- Verify state management in Payment component

### Payment History Empty
- Verify payments array exists in loan document
- Check MongoDB for loan document structure
- Ensure backend is saving payments correctly

## Backend Verification

### Check MongoDB
```javascript
// In MongoDB shell or Compass
db.loanrequests.findOne({ status: 'completed' })

// Should show:
{
  _id: ...,
  amount: 100000,
  remainingBalance: 91667, // after one payment
  payments: [
    {
      amount: 8333,
      date: ISODate("..."),
      transactionId: "TXN...",
      paymentMethod: "upi",
      emiMonth: 1
    }
  ],
  ...
}
```

### Check Backend Logs
Look for:
```
Payment error: [if any errors]
```

## Success Criteria

✅ Payment page loads with correct UI
✅ All 4 payment methods work
✅ Payment processes successfully
✅ Receipt displays with all details
✅ Balance updates in database
✅ Payment history shows all payments
✅ Notifications sent to customer
✅ Multiple payments work correctly
✅ Transaction IDs are unique
✅ EMI month increments properly

## Demo Flow (Quick Test)

1. **Login as customer** with completed loan
2. **Go to My Loans** → See active loan with balance
3. **Click Make Payment** → Payment page opens
4. **Select UPI** → Enter `test@upi`
5. **Click Pay** → Processing animation
6. **See Receipt** → Success with transaction details
7. **Click Done** → Return to My Loans
8. **Verify** → Balance decreased, payment in history
9. **Repeat 2-3 times** → Multiple payments work

## Notes

- All payments are **dummy/simulated** for now
- No actual money is processed
- Transaction IDs are generated client-side
- In production, integrate with real payment gateway
- Consider adding payment gateway webhooks

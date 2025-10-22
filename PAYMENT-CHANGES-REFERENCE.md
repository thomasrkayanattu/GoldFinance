# Payment Flow - All Changes Reference

## Files Created

### 1. `src/components/Customer/Payment.tsx` (NEW FILE)
**Purpose:** Main payment page component with Razorpay-like UI

**Key Features:**
- Payment method selection (UPI, Card, Net Banking, Wallet)
- Form inputs for each payment method
- Payment processing with loading state
- Integrated payment receipt modal
- Navigation and state management

**Main Functions:**
- `handlePayment()` - Processes payment and calls API
- `handleClose()` - Closes payment modal
- `handleReceiptClose()` - Returns to My Loans after payment

**API Call:**
```javascript
POST http://localhost:5000/api/loans/payment
Body: { loanId, amount, emiMonth, paymentMethod }
```

---

## Files Modified

### 2. `src/App.tsx`
**Changes Made:**

**Added Import:**
```typescript
import Payment from './components/Customer/Payment';
```

**Added Route:**
```typescript
<Route path="/customer/payment" element={<Payment />} />
```

**Location:** Inside the Customer routes section (after `/customer/wallet`)

---

### 3. `src/components/Customer/LoanDetails.tsx`
**Changes Made:**

**Added Import:**
```typescript
import { useNavigate } from 'react-router-dom';
```

**Added Hook:**
```typescript
const navigate = useNavigate();
```

**Modified Pay Now Button:**
```typescript
// OLD:
<button className="w-full bg-gradient-to-r from-yellow-500...">
  Pay Now
  <ArrowRightIcon className="h-4 w-4" />
</button>

// NEW:
<button 
  onClick={() => navigate('/customer/payment', { 
    state: { 
      loanId, 
      amount: emiAmount, 
      emiMonth: 1 
    } 
  })}
  className="w-full bg-gradient-to-r from-yellow-500..."
>
  Pay Now
  <ArrowRightIcon className="h-4 w-4" />
</button>
```

**Location:** Line ~358-371 (in the Payment Options section)

---

### 4. `src/pages/customer/MyLoansPage.tsx`
**Changes Made:**

**Added Imports:**
```typescript
import { useNavigate } from 'react-router-dom';
import { CreditCardIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
```

**Updated Interface:**
```typescript
interface LoanRequest {
  _id: string;
  customerId: string;
  amount: number;
  remainingBalance?: number;  // NEW
  purpose?: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed';  // Added 'completed'
  rejectionReason?: string;
  interest?: number;  // NEW
  tenure?: number;  // NEW
  appointmentDetails?: { ... };
  payments?: Array<{  // NEW
    amount: number;
    date: string;
    transactionId: string;
    paymentMethod: string;
    emiMonth: number;
  }>;
  createdAt: string;
}
```

**Added Hook:**
```typescript
const navigate = useNavigate();
```

**Updated Status Badge:**
```typescript
// Added 'completed' status handling
<span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ${
  loan.status === 'completed'
    ? 'bg-blue-100 text-blue-800'
    : loan.status === 'approved' 
    ? 'bg-green-100 text-green-800' 
    : loan.status === 'rejected'
    ? 'bg-red-100 text-red-800'
    : 'bg-yellow-100 text-yellow-800'
}`}>
  {loan.status === 'completed' && <CheckCircleIcon className="h-5 w-5" />}
  ...
</span>
```

**Updated Application Status:**
```typescript
<p className="font-semibold text-gray-900">
  {loan.status === 'pending' && 'Under Review'}
  {loan.status === 'approved' && 'Approved'}
  {loan.status === 'rejected' && 'Rejected'}
  {loan.status === 'completed' && 'Active'}  // NEW
</p>
```

**Added Completed Status Section (NEW - Large Addition):**
```typescript
{/* Completed Status - Active Loan */}
{loan.status === 'completed' && (
  <div className="space-y-4">
    {/* Loan Balance Card */}
    <div className="bg-gradient-to-r from-blue-50 to-blue-100 border border-blue-200 rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-semibold text-blue-900 mb-1">Active Loan</h4>
          <p className="text-sm text-blue-700">Your loan is active and ready for payments</p>
        </div>
        <CheckCircleIcon className="h-8 w-8 text-blue-600" />
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div className="bg-white rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Original Amount</p>
          <p className="text-2xl font-bold text-gray-900">₹{loan.amount.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-lg p-4">
          <p className="text-sm text-gray-600 mb-1">Remaining Balance</p>
          <p className="text-2xl font-bold text-blue-600">
            ₹{(loan.remainingBalance ?? loan.amount).toLocaleString()}
          </p>
        </div>
      </div>

      <button
        onClick={() => navigate('/customer/payment', { 
          state: { 
            loanId: loan._id, 
            amount: Math.ceil((loan.remainingBalance ?? loan.amount) / (loan.tenure ?? 12)),
            emiMonth: (loan.payments?.length ?? 0) + 1
          } 
        })}
        className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white font-semibold py-3 rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2"
      >
        <CreditCardIcon className="h-5 w-5" />
        Make Payment
        <ArrowRightIcon className="h-4 w-4" />
      </button>
    </div>

    {/* Payment History */}
    {loan.payments && loan.payments.length > 0 && (
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h5 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <DocumentTextIcon className="h-5 w-5" />
          Payment History
        </h5>
        <div className="space-y-3">
          {loan.payments.map((payment, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <CheckCircleIcon className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="font-semibold text-gray-900">EMI Month {payment.emiMonth}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(payment.date).toLocaleDateString('en-IN')}
                  </p>
                  <p className="text-xs text-gray-500">TXN: {payment.transactionId}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-900">₹{payment.amount.toLocaleString()}</p>
                <p className="text-xs text-gray-600">{payment.paymentMethod.toUpperCase()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
)}
```

**Location:** Added after the "Rejected Status" section (~line 252-326)

---

### 5. `src/components/Customer/LoanTracker.tsx`
**Changes Made:**

**Updated Interface:**
```typescript
interface LoanTrackerProps {
  status: 'pending' | 'approved' | 'rejected' | 'completed';  // Added 'completed'
  createdAt: string;
  appointmentDetails?: { ... };
  rejectionReason?: string;
}
```

**Updated Steps Logic:**
```typescript
// OLD:
{
  id: 3,
  name: status === 'rejected' ? 'Application Rejected' : 'Loan Approved',
  description: status === 'rejected' 
    ? 'Your application was not approved' 
    : status === 'approved'
    ? 'Your loan has been approved!'
    : 'Awaiting approval decision',
  status: status === 'approved' ? 'completed' : status === 'rejected' ? 'rejected' : 'upcoming',
  date: status !== 'pending' ? 'Completed' : undefined,
}

// NEW:
{
  id: 3,
  name: status === 'rejected' ? 'Application Rejected' : 'Loan Approved',
  description: status === 'rejected' 
    ? 'Your application was not approved' 
    : status === 'approved' || status === 'completed'
    ? 'Your loan has been approved!'
    : 'Awaiting approval decision',
  status: status === 'approved' || status === 'completed' ? 'completed' : status === 'rejected' ? 'rejected' : 'upcoming',
  date: status !== 'pending' ? 'Completed' : undefined,
}
```

**Updated Gold Submission Step:**
```typescript
// OLD:
if (status === 'approved' && appointmentDetails) {
  steps.push({
    id: 4,
    name: 'Gold Submission',
    description: 'Visit branch to submit gold items',
    status: 'upcoming',
    date: new Date(appointmentDetails.date).toLocaleDateString(),
  });
}

// NEW:
if ((status === 'approved' || status === 'completed') && appointmentDetails) {
  steps.push({
    id: 4,
    name: status === 'completed' ? 'Gold Verified ✓' : 'Gold Submission',
    description: status === 'completed' ? 'Gold items verified and loan activated' : 'Visit branch to submit gold items',
    status: status === 'completed' ? 'completed' : 'upcoming',
    date: new Date(appointmentDetails.date).toLocaleDateString(),
  });
}
```

**Location:** Lines ~4, ~31-41, ~44-52

---

## Backend Files Modified

### 6. `backend/src/models/LoanRequest.ts`
**Changes Made:**

**Updated Interface:**
```typescript
export interface ILoanRequest extends Document {
  customerId: string;
  amount: number;
  remainingBalance?: number;  // NEW
  purpose?: string;
  collateralType?: 'gold' | 'none' | 'other';
  interest?: number;
  tenure?: number;
  goldDetails?: { ... };
  status: LoanStatus;
  rejectionReason?: string;
  appointmentDetails?: { ... };
  payments?: Array<{  // NEW
    amount: number;
    date: Date;
    transactionId: string;
    paymentMethod: string;
    emiMonth: number;
  }>;
  createdAt: Date;
  updatedAt: Date;
}
```

**Updated Schema:**
```typescript
const LoanRequestSchema = new Schema<ILoanRequest>(
  {
    customerId: { type: String, required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    remainingBalance: { type: Number, min: 0 },  // NEW
    purpose: { type: String },
    collateralType: { type: String, enum: ['gold', 'none', 'other'], default: 'none' },
    interest: Number,
    tenure: Number,
    goldDetails: { ... },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed'], default: 'pending', index: true },
    rejectionReason: { type: String },
    appointmentDetails: { ... },
    payments: [{  // NEW
      amount: { type: Number, required: true },
      date: { type: Date, default: Date.now },
      transactionId: { type: String, required: true },
      paymentMethod: { type: String, required: true },
      emiMonth: { type: Number, required: true },
    }],
  },
  { timestamps: true }
);
```

**Location:** Lines ~8, ~42, ~61-67

---

### 7. `backend/src/controllers/loan.controller.ts`
**Changes Made:**

**Modified completeLoan Function:**
```typescript
// Added remainingBalance initialization
const updated = await LoanRequest.findByIdAndUpdate(
  id,
  { 
    status: 'completed',
    remainingBalance: loan.amount  // NEW - Initialize remaining balance
  },
  { new: true }
);
```

**Added New Function (NEW - Large Addition):**
```typescript
// Customer: make payment
export async function makePayment(req: Request, res: Response) {
  try {
    if (!req.user || req.user.role !== 'customer') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const { loanId, amount, emiMonth, paymentMethod } = req.body;

    if (!loanId || !amount || !emiMonth || !paymentMethod) {
      return res.status(400).json({ 
        message: 'Missing required fields: loanId, amount, emiMonth, paymentMethod' 
      });
    }

    const loan = await LoanRequest.findById(loanId);
    if (!loan) {
      return res.status(404).json({ message: 'Loan not found' });
    }

    // Verify the loan belongs to the customer
    if (loan.customerId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized access to this loan' });
    }

    // Verify loan is completed (active)
    if (loan.status !== 'completed') {
      return res.status(400).json({ 
        message: 'Can only make payments on active loans',
        currentStatus: loan.status 
      });
    }

    // Generate transaction ID
    const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 1000)}`;

    // Calculate new remaining balance
    const currentBalance = loan.remainingBalance ?? loan.amount;
    const newBalance = Math.max(0, currentBalance - amount);

    // Add payment record
    const payment = {
      amount: Number(amount),
      date: new Date(),
      transactionId,
      paymentMethod,
      emiMonth: Number(emiMonth),
    };

    // Update loan with payment and new balance
    const updated = await LoanRequest.findByIdAndUpdate(
      loanId,
      { 
        $push: { payments: payment },
        remainingBalance: newBalance
      },
      { new: true }
    );

    // Send notification to customer
    await createNotification(
      req.user.id,
      'Payment Successful! 💰',
      `Your payment of ₹${Number(amount).toLocaleString()} has been processed successfully. Remaining balance: ₹${newBalance.toLocaleString()}`,
      'success',
      loanId,
      'loan'
    );

    return res.json({
      success: true,
      transactionId,
      remainingBalance: newBalance,
      payment,
      loan: updated
    });
  } catch (err: any) {
    console.error('Payment error:', err);
    return res.status(500).json({ message: 'Failed to process payment', error: err?.message });
  }
}
```

**Location:** 
- Modified completeLoan: Line ~234-240
- Added makePayment: Line ~259-339

---

### 8. `backend/src/routes/loan.route.ts`
**Changes Made:**

**Updated Import:**
```typescript
// OLD:
import { approveLoan, completeLoan, getMyLoans, listLoans, rejectLoan, submitLoan } from '../controllers/loan.controller';

// NEW:
import { approveLoan, completeLoan, getMyLoans, listLoans, rejectLoan, submitLoan, makePayment } from '../controllers/loan.controller';
```

**Added Route:**
```typescript
// Customer
router.post('/submit', submitLoan);
router.get('/me', getMyLoans);
router.post('/payment', makePayment);  // NEW
```

**Location:** Line ~2 (import), Line ~13 (route)

---

## Summary of Changes

### Frontend (7 files)
1. **Created:** `Payment.tsx` - Complete payment page component
2. **Modified:** `App.tsx` - Added payment route
3. **Modified:** `LoanDetails.tsx` - Added Pay Now navigation
4. **Modified:** `MyLoansPage.tsx` - Added payment UI and history
5. **Modified:** `LoanTracker.tsx` - Added completed status support

### Backend (3 files)
6. **Modified:** `LoanRequest.ts` - Added payment tracking fields
7. **Modified:** `loan.controller.ts` - Added payment handler
8. **Modified:** `loan.route.ts` - Added payment endpoint

### Documentation (3 files)
9. **Created:** `PAYMENT-FLOW-IMPLEMENTATION.md` - Technical documentation
10. **Created:** `PAYMENT-TESTING-GUIDE.md` - Testing instructions
11. **Created:** `PAYMENT-CHANGES-REFERENCE.md` - This file

---

## Key Changes Summary

### Database Schema
- Added `remainingBalance` field to track outstanding amount
- Added `payments` array to store payment history

### API Endpoints
- Added `POST /api/loans/payment` for processing payments

### UI Components
- New payment page with Razorpay-like interface
- Payment receipt modal
- Payment history display
- Balance tracking UI

### Business Logic
- Payment processing and validation
- Balance calculation and updates
- Transaction ID generation
- Payment history tracking
- Notification system integration

---

## Migration Notes

If you have existing loans in "completed" status, you may need to:

1. **Initialize remainingBalance:**
```javascript
db.loanrequests.updateMany(
  { status: 'completed', remainingBalance: { $exists: false } },
  { $set: { remainingBalance: '$amount' } }
)
```

2. **Initialize payments array:**
```javascript
db.loanrequests.updateMany(
  { status: 'completed', payments: { $exists: false } },
  { $set: { payments: [] } }
)
```

---

## Testing Checklist

- [ ] Backend server restarted
- [ ] Frontend running
- [ ] Can navigate to payment page
- [ ] All payment methods selectable
- [ ] Payment processes successfully
- [ ] Receipt displays correctly
- [ ] Balance updates in database
- [ ] Payment appears in history
- [ ] Multiple payments work
- [ ] Notifications sent

---

**Last Updated:** 2025-10-09
**Version:** 1.0
**Status:** Complete and Ready for Testing

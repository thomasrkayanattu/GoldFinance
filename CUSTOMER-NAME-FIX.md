# Customer Name Display Fix

## Issue
Staff loan approval page was showing staff member's name instead of the customer's name who applied for the loan.

## Root Cause
The `/api/auth/profile` endpoint was only returning the logged-in user's profile (the staff member), not supporting fetching other users' profiles.

## Solution
Modified the `getProfile` endpoint to support the `x-user-id` header for staff members, allowing them to fetch any user's profile.

---

## Backend Changes

### Updated `getProfile` Function
```typescript
export async function getProfile(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    // Check if staff is requesting another user's profile
    const requestedUserId = req.headers['x-user-id'] as string;
    let userId = req.user.id;

    if (requestedUserId && req.user.role === 'staff') {
      // Staff can view any user's profile
      userId = requestedUserId;
    }

    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({
      id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      kycStatus: user.kycStatus,
      createdAt: user.createdAt,
    });
  } catch (err: any) {
    console.error('Get profile error:', err);
    return res.status(500).json({ 
      message: 'Failed to get profile', 
      error: err?.message 
    });
  }
}
```

---

## How It Works

### For Regular Users (Customer/Staff viewing own profile)
```
GET /api/auth/profile
Authorization: Bearer <token>

Returns: Logged-in user's profile
```

### For Staff Viewing Customer Profile
```
GET /api/auth/profile
Authorization: Bearer <staff-token>
x-user-id: <customer-id>

Returns: Customer's profile (only if requester is staff)
```

---

## Frontend Usage

### In LoanApproval.tsx
```typescript
useEffect(() => {
  const fetchCustomerName = async () => {
    if (selectedLoan) {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/auth/profile`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'x-user-id': selectedLoan.customerId,  // Customer's ID
        },
      });
      if (response.ok) {
        const customerData = await response.json();
        setCustomerName(customerData.name);  // Customer's actual name
      }
    }
  };
  fetchCustomerName();
}, [selectedLoan]);
```

---

## Security

### Access Control
- ✅ Only **staff members** can fetch other users' profiles
- ✅ Customers can only fetch their own profile
- ✅ Authentication required (JWT token)
- ✅ Password never returned in response

### Validation
```typescript
if (requestedUserId && req.user.role === 'staff') {
  // Only staff can use x-user-id header
  userId = requestedUserId;
}
```

---

## Testing

### Test 1: Staff Views Customer Name
1. **Login as staff**
2. **Select a loan application**
3. **Check console:**
   ```
   Fetching customer name for ID: 507f1f77bcf86cd799439012
   Customer data received: { name: "Rajesh Kumar", email: "rajesh@example.com", ... }
   ```
4. **Verify:** Customer name displays as "Rajesh Kumar" (not staff name)

### Test 2: Customer Views Own Profile
1. **Login as customer**
2. **View profile**
3. **Verify:** Shows customer's own name

### Test 3: Customer Cannot View Other Profiles
1. **Login as customer**
2. **Try to fetch with x-user-id header**
3. **Verify:** Returns customer's own profile (ignores header)

---

## Files Modified

1. **`backend/src/controllers/auth.controller.ts`**
   - Updated `getProfile` function
   - Added support for `x-user-id` header
   - Added staff role check

2. **`src/components/Staff/LoanApproval.tsx`**
   - Already had correct implementation
   - Uses `x-user-id` header to fetch customer profile

---

## Summary

✅ **Backend now supports fetching customer profiles for staff**  
✅ **Staff can view any user's profile using x-user-id header**  
✅ **Security maintained - only staff can use this feature**  
✅ **Customer name now displays correctly in loan approval page**  

**The loan approval page now shows the actual customer's name who applied for the loan!** 🎉

---

## Example

### Before Fix
```
Customer Name: Staff Member Name  ❌
```

### After Fix
```
Customer Name: Rajesh Kumar  ✅
```

The customer name is now fetched correctly from the database!

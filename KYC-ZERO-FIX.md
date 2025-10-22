# Fix: Pending KYC Showing 0 and Photos Not Visible

## Issues Fixed

### 1. Wrong API Endpoint
**Problem:** Frontend was calling `/api/kyc/list` but backend route is `/api/kyc`

**Fix:** Changed endpoint from `/api/kyc/list` to `/api/kyc`

### 2. Photos Not Displaying
**Problem:** Images weren't showing as thumbnails

**Fix:** Changed to "View Photo" buttons that open full-size images in new tabs

---

## Changes Made

### Backend
✅ **KYC Model** - Added `documents` field to store photos
✅ **KYC Controller** - Accepts and stores document photos

### Frontend
✅ **KYC Form** - Converts files to base64 before submission
✅ **Staff Dashboard** - Fixed endpoint to `/api/kyc`
✅ **Staff Dashboard** - Added debug logging
✅ **Staff Dashboard** - Changed to "View Photo" buttons

---

## How to Verify the Fix

### Step 1: Run Diagnostic Script
```powershell
.\test-kyc-photos.ps1
```

This will:
- Login as staff
- Test the KYC endpoint
- Show all KYC requests
- Display document status
- Tell you exactly what's in the database

### Step 2: Check Browser Console
1. Open staff dashboard
2. Press F12 → Console tab
3. Look for these logs:
   ```
   ✅ Fetched KYC data: [...]
   ✅ Total KYC: X
   ✅ Pending KYC: [...]
   ✅ Pending count: X
   ```

### Step 3: Check Dashboard Display
- **Pending KYC stat** should show correct count
- **KYC Requests tab** should show KYC cards
- **"View Photo" buttons** should appear if documents exist

---

## Possible Reasons for Still Showing 0

### Reason 1: No KYC Requests in Database
**Check:** Has any customer submitted KYC?

**Solution:**
1. Login as customer
2. Go to KYC form
3. Fill in all details
4. Upload all 4 documents:
   - PAN Card
   - Aadhaar Card
   - Photo
   - Income Proof
5. Submit KYC
6. Return to staff dashboard

### Reason 2: KYC Already Approved/Rejected
**Check:** All KYC requests might be processed

**Solution:**
- This is normal if all KYC are approved/rejected
- Only pending KYC show in the count
- Check "Total Approved" to see processed KYC

### Reason 3: Documents Not Uploaded
**Check:** Customer submitted KYC without documents

**Solution:**
- Run `.\test-kyc-photos.ps1` to check
- If "Documents: None", customer needs to resubmit
- Make document upload mandatory in KYC form

### Reason 4: Backend Not Running
**Check:** Backend server status

**Solution:**
```powershell
cd backend
npm run dev
```

---

## Testing Steps

### Test 1: Create KYC with Documents
1. **Register as customer** (if not already)
2. **Login as customer**
3. **Go to KYC form**
4. **Fill all fields:**
   - Full Name
   - PAN Number
   - Aadhaar Number
   - Address
   - Date of Birth
   - Occupation
   - Monthly Income

5. **Upload all 4 documents:**
   - Click "Upload File" for PAN Card
   - Select image file
   - Wait for "Upload complete"
   - Repeat for Aadhaar, Photo, Income Proof

6. **Submit KYC**
7. **Logout**

### Test 2: View as Staff
1. **Login as staff**
2. **Check dashboard:**
   - Should see: Pending KYC = 1
3. **Click "KYC Requests" tab**
4. **Verify KYC card shows:**
   - Customer name
   - PAN and Aadhaar numbers
   - Address
   - **"📎 Submitted Documents:"**
   - **4 blue "View" buttons**

5. **Click "View PAN Card" button:**
   - Photo opens in new tab
   - Should see PAN card image

6. **Click other "View" buttons:**
   - Each opens respective document

### Test 3: Check Console Logs
1. **Open DevTools (F12)**
2. **Go to Console tab**
3. **Look for:**
   ```
   ✅ Fetched KYC data: [{...}]
   ✅ Total KYC: 1
   ✅ Pending KYC: [{...}]
   ✅ Pending count: 1
   ```

4. **If you see empty arrays:**
   - No KYC in database
   - Customer needs to submit KYC

---

## API Endpoint Verification

### Test KYC Endpoint Manually
```powershell
# Login as staff
$loginResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
    -Method POST `
    -Body '{"email":"staff@goldfinance.com","password":"demo123"}' `
    -ContentType "application/json"

$token = ($loginResponse.Content | ConvertFrom-Json).token

# Test KYC endpoint
$headers = @{ "Authorization" = "Bearer $token" }
$kycResponse = Invoke-WebRequest -Uri "http://localhost:5000/api/kyc" -Headers $headers

# Display results
$kycResponse.Content | ConvertFrom-Json | Format-List
```

### Expected Response
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "customerId": "507f1f77bcf86cd799439012",
    "fullName": "Rajesh Kumar",
    "panNumber": "ABCDE1234F",
    "aadhaarNumber": "1234 5678 9012",
    "address": "123 Main St, Mumbai",
    "documents": {
      "panCard": "data:image/jpeg;base64,/9j/4AAQ...",
      "aadhaarCard": "data:image/jpeg;base64,/9j/4AAQ...",
      "photo": "data:image/jpeg;base64,/9j/4AAQ...",
      "incomeProof": "data:image/jpeg;base64,/9j/4AAQ..."
    },
    "status": "pending",
    "createdAt": "2025-10-02T04:00:00.000Z",
    "updatedAt": "2025-10-02T04:00:00.000Z"
  }
]
```

---

## Document Upload Flow

### Customer Side:
```
1. Customer selects file
   ↓
2. File converted to base64
   ↓
3. Base64 string stored in state
   ↓
4. On submit, base64 sent to backend
   ↓
5. Backend stores in MongoDB
```

### Staff Side:
```
1. Staff dashboard fetches KYC data
   ↓
2. Receives KYC with documents field
   ↓
3. Displays "View Photo" buttons
   ↓
4. Staff clicks button
   ↓
5. window.open(base64String, '_blank')
   ↓
6. Browser opens image in new tab
```

---

## Troubleshooting

### Issue: Pending KYC still shows 0
**Diagnostic Steps:**

1. **Check console logs:**
   ```
   ✅ Fetched KYC data: []  ← Empty array means no data
   ✅ Total KYC: 0
   ✅ Pending count: 0
   ```

2. **Run diagnostic script:**
   ```powershell
   .\test-kyc-photos.ps1
   ```

3. **Check MongoDB:**
   - Open MongoDB Compass
   - Connect to database
   - Check `kycrequests` collection
   - Count documents with `status: 'pending'`

4. **If no data exists:**
   - Customer hasn't submitted KYC yet
   - Create test KYC request

### Issue: "View Photo" buttons not appearing
**Possible Causes:**

1. **Documents field is empty:**
   - Customer submitted KYC before photo feature was added
   - Customer skipped document upload
   - Documents not sent to backend

2. **Documents field is null:**
   - Check MongoDB document
   - Should have `documents: { panCard: "data:image...", ... }`

3. **Base64 conversion failed:**
   - Check browser console for errors
   - Verify FileReader API is working

**Solutions:**
- Customer needs to resubmit KYC with documents
- Or manually add documents to existing KYC in MongoDB

### Issue: Clicking "View Photo" opens blank page
**Causes:**
- Invalid base64 string
- Corrupted data
- Missing data URI prefix

**Check:**
- Base64 should start with: `data:image/jpeg;base64,`
- Or: `data:image/png;base64,`
- Or: `data:application/pdf;base64,`

**Solution:**
- Re-upload documents
- Check file conversion logic
- Verify FileReader is working

---

## MongoDB Query to Check Data

### Check KYC Requests
```javascript
// In MongoDB shell or Compass
db.kycrequests.find({})
db.kycrequests.countDocuments({ status: 'pending' })

// Check if documents exist
db.kycrequests.find({ 
  documents: { $exists: true, $ne: null } 
})

// Check specific KYC
db.kycrequests.findOne({ status: 'pending' })
```

### Sample Document Structure
```json
{
  "_id": ObjectId("..."),
  "customerId": "...",
  "fullName": "Rajesh Kumar",
  "panNumber": "ABCDE1234F",
  "aadhaarNumber": "1234 5678 9012",
  "address": "123 Main St",
  "documents": {
    "panCard": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "aadhaarCard": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "photo": "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    "incomeProof": "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
  },
  "status": "pending",
  "createdAt": ISODate("2025-10-02T04:00:00.000Z"),
  "updatedAt": ISODate("2025-10-02T04:00:00.000Z")
}
```

---

## Files Modified

1. **`backend/src/models/KycRequest.ts`** - Added documents field
2. **`backend/src/controllers/kyc.controller.ts`** - Accept documents
3. **`src/components/Customer/KYCForm.tsx`** - Convert files to base64
4. **`src/components/Staff/Dashboard.tsx`** - Fixed endpoint, added photo buttons

---

## Summary

✅ **Fixed KYC endpoint:** `/api/kyc/list` → `/api/kyc`  
✅ **Added debug logging:** Shows fetched data in console  
✅ **Changed to buttons:** "View Photo" instead of thumbnails  
✅ **Created diagnostic script:** `test-kyc-photos.ps1`  

**Next Steps:**
1. Refresh staff dashboard (or wait 10 seconds)
2. Check browser console for logs
3. Run `.\test-kyc-photos.ps1` to diagnose
4. If no data, create test KYC request as customer

The pending KYC count should now display correctly! 🎉

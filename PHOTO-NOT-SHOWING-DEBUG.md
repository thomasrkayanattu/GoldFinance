# Photo Not Showing - Debugging Guide

## Why Photos Might Not Show

### 1. Old Loan Applications
**Problem:** Loans submitted BEFORE the photo fix don't have photos in the database.

**Solution:** Submit a NEW loan application as customer.

### 2. Photos Not Converted to Base64
**Problem:** GoldUpload component might not be converting photos.

**Check:** Browser console when uploading gold items.

### 3. Photos Not Sent to Backend
**Problem:** Dashboard might not be sending photos to API.

**Check:** Browser console when submitting loan.

### 4. Photos Not in Database
**Problem:** Backend might not be saving photos.

**Check:** MongoDB database directly.

---

## Step-by-Step Debugging

### Step 1: Clear Old Data (Optional)
If you want to start fresh, delete old loans from MongoDB:
```javascript
// In MongoDB Compass or shell
db.loanrequests.deleteMany({})
```

### Step 2: Submit NEW Loan as Customer

1. **Login as customer**
2. **Open browser console (F12)**
3. **Upload gold items:**
   - Type: Necklace
   - Weight: 50
   - Purity: 22K
   - Description: "Test Gold Necklace"
   - **Upload 2 photos**

4. **Click "Calculate Loan Amount"**
5. **Click "Proceed to Loan Application"**
6. **Check console - should see:**
   ```
   Gold data with photos: {
     items: [{
       type: "Necklace",
       description: "Test Gold Necklace",
       weight: 50,
       karat: 22,
       photos: [
         "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
         "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
       ]
     }]
   }
   ```
   ✅ If you see base64 strings starting with "data:image/" → Photos converted correctly!
   ❌ If photos array is empty or has File objects → Photo conversion failed

7. **Fill loan application:**
   - Amount: ₹50,000
   - Purpose: "Test Loan"

8. **Click "Submit Loan Application"**
9. **Check console - should see:**
   ```
   Submitting loan application: {
     amount: 50000,
     purpose: "Test Loan",
     goldDetails: {
       weightGrams: 50,
       karat: 22,
       description: "Test Gold Necklace",
       photos: [
         "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
         "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
       ]
     }
   }
   
   Loan submitted successfully: {
     _id: "507f1f77bcf86cd799439011",
     ...
   }
   ```
   ✅ If you see "Loan submitted successfully" → Loan saved to database
   ❌ If you see error → Check error message

### Step 3: View as Staff

1. **Login as staff**
2. **Go to Gold Verification page** (`/staff/gold-verification`)
3. **Check if loan appears in list**
   - ✅ If loan shows → Backend saved it correctly
   - ❌ If no loans → Check Step 2 again

4. **Click "Verify Gold"**
5. **Check if photos section appears:**
   ```
   📸 Gold Item Photos (2)
   [Photo 1] [Photo 2]
   ```
   - ✅ If you see photo buttons → Photos are in the data
   - ❌ If no photos section → Photos not in database

6. **Click "Photo 1" button**
7. **Check if modal opens with photo**
   - ✅ If photo displays → Everything works!
   - ❌ If blank/error → Photo data is corrupted

---

## Common Issues and Fixes

### Issue 1: Console shows File objects instead of base64
```javascript
// BAD - File objects
photos: [File, File]

// GOOD - Base64 strings
photos: ["data:image/jpeg;base64,...", "data:image/jpeg;base64,..."]
```

**Fix:** Make sure you're using the UPDATED GoldUpload.tsx with `fileToBase64` function.

**Verify:**
```powershell
# Check if the file has the fileToBase64 function
Select-String -Path "src\components\Customer\GoldUpload.tsx" -Pattern "fileToBase64"
```

### Issue 2: "Loan submitted successfully" but no photos in staff view

**Check MongoDB:**
```javascript
// Find the loan
db.loanrequests.findOne({ status: 'pending' })

// Should have:
{
  goldDetails: {
    photos: ["data:image/jpeg;base64,...", ...]
  }
}
```

**If photos array is empty in MongoDB:**
- Backend didn't receive photos
- Check customer console for "Submitting loan application"
- Verify goldDetails.photos has base64 strings

### Issue 3: Photos section doesn't appear in staff view

**Check the condition:**
```typescript
{loan.goldDetails?.photos && loan.goldDetails.photos.length > 0 && (
  // Photos section
)}
```

**Debug:**
```javascript
// In staff console
console.log('Gold details:', loan.goldDetails);
console.log('Photos:', loan.goldDetails?.photos);
console.log('Photo count:', loan.goldDetails?.photos?.length);
```

### Issue 4: Modal opens but photo is blank

**Possible causes:**
- Invalid base64 string
- Corrupted data
- Missing data URI prefix

**Check:**
```javascript
// Photo should start with:
"data:image/jpeg;base64,..." or
"data:image/png;base64,..." or
"data:image/jpg;base64,..."
```

---

## Quick Verification Script

### PowerShell Script to Check Everything

```powershell
# 1. Check if GoldUpload has fileToBase64
Write-Host "Checking GoldUpload.tsx..." -ForegroundColor Yellow
$hasFileToBase64 = Select-String -Path "src\components\Customer\GoldUpload.tsx" -Pattern "fileToBase64" -Quiet
if ($hasFileToBase64) {
    Write-Host "✓ fileToBase64 function exists" -ForegroundColor Green
} else {
    Write-Host "✗ fileToBase64 function missing!" -ForegroundColor Red
}

# 2. Check if Dashboard submits to API
Write-Host "`nChecking Dashboard.tsx..." -ForegroundColor Yellow
$hasLoanSubmit = Select-String -Path "src\components\Customer\Dashboard.tsx" -Pattern "loans/submit" -Quiet
if ($hasLoanSubmit) {
    Write-Host "✓ Loan submission to API exists" -ForegroundColor Green
} else {
    Write-Host "✗ Loan submission missing!" -ForegroundColor Red
}

# 3. Check if GoldVerification component exists
Write-Host "`nChecking GoldVerification.tsx..." -ForegroundColor Yellow
if (Test-Path "src\components\Staff\GoldVerification.tsx") {
    Write-Host "✓ GoldVerification component exists" -ForegroundColor Green
} else {
    Write-Host "✗ GoldVerification component missing!" -ForegroundColor Red
}

Write-Host "`nNext steps:" -ForegroundColor Cyan
Write-Host "1. Submit a NEW loan as customer" -ForegroundColor White
Write-Host "2. Check browser console for 'Gold data with photos'" -ForegroundColor White
Write-Host "3. Check browser console for 'Loan submitted successfully'" -ForegroundColor White
Write-Host "4. View as staff in Gold Verification page" -ForegroundColor White
```

---

## Expected Console Output

### Customer Side (When Uploading Gold)
```
Gold data with photos: {
  items: [
    {
      type: "Necklace",
      weight: 50,
      karat: 22,
      description: "Test Gold Necklace",
      photos: [
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCABkAGQDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlbaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP0...",
        "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD..."
      ]
    }
  ],
  totalValue: 37500,
  goldPrice: 6000
}
```

### Customer Side (When Submitting Loan)
```
Submitting loan application: {
  amount: 50000,
  purpose: "Test Loan",
  collateralType: "gold",
  goldDetails: {
    weightGrams: 50,
    karat: 22,
    description: "Test Gold Necklace",
    photos: [
      "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
      "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
    ]
  }
}

Loan submitted successfully: {
  _id: "507f1f77bcf86cd799439011",
  customerId: "507f1f77bcf86cd799439012",
  amount: 50000,
  goldDetails: {
    weightGrams: 50,
    karat: 22,
    description: "Test Gold Necklace",
    photos: [...]
  },
  status: "pending",
  createdAt: "2025-10-02T05:55:00.000Z"
}
```

### Staff Side (When Viewing)
```
Fetching customer name for ID: 507f1f77bcf86cd799439012
Customer data received: { name: "Rajesh Kumar", ... }
```

---

## Summary

✅ **If photos show:** Everything is working correctly!

❌ **If photos don't show:**
1. Check customer console for base64 strings
2. Check if loan was submitted successfully
3. Submit a NEW loan (old ones don't have photos)
4. Check MongoDB to verify photos are saved
5. Check staff console for any errors

**Most likely issue:** You're viewing an OLD loan that was submitted before the photo fix. Submit a NEW loan application to test!

---

## Test Checklist

- [ ] GoldUpload has `fileToBase64` function
- [ ] Dashboard submits to `/api/loans/submit`
- [ ] Customer console shows base64 photos when uploading gold
- [ ] Customer console shows "Loan submitted successfully"
- [ ] MongoDB has loan with goldDetails.photos array
- [ ] Staff can see loan in Gold Verification page
- [ ] Photos section appears with photo count
- [ ] Clicking photo button opens modal
- [ ] Photo displays in modal

If all checked ✅ → Photos are working!
If any unchecked ❌ → That's where the issue is!

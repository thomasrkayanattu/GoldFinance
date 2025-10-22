# Diagnose: Photos Not Showing in Staff View

## Quick Diagnosis

Run this command to check if photos exist in database:

```powershell
.\check-photos-in-db.ps1
```

This will tell you:
- ✅ How many loans have photos
- ❌ How many loans don't have photos
- 📋 Details of each loan

---

## Possible Scenarios

### Scenario 1: No Loans Have Photos

**Output:**
```
NO LOANS WITH PHOTOS FOUND!
Total loans: 3
Loans WITH photos: 0
Loans WITHOUT photos: 3
```

**Cause:** All loans were submitted BEFORE the photo fix

**Solution:**
```powershell
# Submit a test loan with photos
.\test-loan-with-photos.ps1
```

Then check again:
```powershell
.\check-photos-in-db.ps1
```

Should now show at least 1 loan with photos.

---

### Scenario 2: Some Loans Have Photos

**Output:**
```
PHOTOS FOUND IN DATABASE!
Total loans: 5
Loans WITH photos: 2
Loans WITHOUT photos: 3
```

**This is GOOD!** Photos are in the database.

**Next steps:**

1. **Login as staff in browser**
2. **Go to Gold Verification page**
3. **Open console (F12)**
4. **Look for loans WITH photos** (check the "Created" date - newest ones)
5. **Click "Verify Gold" on a loan with photos**
6. **Check console output:**

```
📋 Fetched loans: [...]
📸 Loans with photos: 2

Loan 1: { photoCount: 0, hasPhotos: false }  ← OLD loan
Loan 2: { photoCount: 0, hasPhotos: false }  ← OLD loan
Loan 3: { photoCount: 2, hasPhotos: true }   ← NEW loan ✓
Loan 4: { photoCount: 2, hasPhotos: true }   ← NEW loan ✓
Loan 5: { photoCount: 0, hasPhotos: false }  ← OLD loan
```

**Click on Loan 3 or 4** (the ones with `photoCount: 2`)

7. **Check console for:**

```
🔍 Selected loan for verification: {
  id: "...",
  description: "Test Gold Necklace",
  hasGoldDetails: true,
  hasPhotos: true,
  photoCount: 2,
  photosArray: ["data:image/jpeg;base64,...", ...]
}

📸 Photo details:
  Photo 1: {
    length: 12345,
    preview: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    isBase64: true
  }
  Photo 2: {
    length: 12345,
    preview: "data:image/jpeg;base64,/9j/4AAQSkZJRg...",
    isBase64: true
  }
```

8. **Photos should display as thumbnails**

---

### Scenario 3: Photos in DB but Not Showing

**Console shows:**
```
🔍 Selected loan for verification: {
  photoCount: 2,
  hasPhotos: true
}

📸 Photo details:
  Photo 1: { length: 12345, isBase64: true }
```

**But photos don't display on screen.**

**Possible causes:**

#### A. Images Too Large
- Browser can't render very large base64 images
- Check photo length in console
- If > 1,000,000 characters, image is too large

**Solution:** Use smaller images (< 1MB)

#### B. Browser Cache
- Old JavaScript is cached

**Solution:**
```
Hard refresh: Ctrl + Shift + R
Or: Clear cache and reload
```

#### C. React Rendering Issue
- Component not re-rendering

**Solution:**
- Refresh the page
- Click "Back to List" then "Verify Gold" again

#### D. CSS/Display Issue
- Photos are there but hidden

**Solution:**
- Right-click on photo area → Inspect Element
- Check if `<img>` tags exist
- Check CSS display properties

---

## Step-by-Step Debugging

### Step 1: Check Database

```powershell
.\check-photos-in-db.ps1
```

**Look for:**
- At least 1 loan with photos
- Photo length > 1000 characters
- Photo starts with "data:image/"

### Step 2: Check Staff Console (List View)

**Open Gold Verification page**

**Console should show:**
```
📋 Fetched loans: [...]
📸 Loans with photos: 1

Loan 1: { photoCount: 2, hasPhotos: true }
```

**If photoCount is 0:**
- That loan doesn't have photos
- Look for a different loan
- Or submit a new loan with photos

### Step 3: Check Staff Console (Detail View)

**Click "Verify Gold" on loan with photos**

**Console should show:**
```
🔍 Selected loan for verification: {
  photoCount: 2,
  hasPhotos: true,
  photosArray: ["data:image/...", "data:image/..."]
}

📸 Photo details:
  Photo 1: { length: 12345, isBase64: true }
  Photo 2: { length: 12345, isBase64: true }
```

**If console shows this but photos don't display:**
- Check browser console for errors
- Check Network tab for failed requests
- Try hard refresh (Ctrl + Shift + R)

### Step 4: Check Photo Display

**On Gold Verification detail page, you should see:**

```
📸 Gold Item Photos (2)

[Photo thumbnail 1] [Photo thumbnail 2]
     Photo 1             Photo 2
```

**If you see red warning instead:**
```
⚠️ No photos uploaded for this gold item
```

**This means:**
- Console is lying (photos not actually there)
- OR condition check is wrong
- Check console output from Step 3

---

## Common Issues and Fixes

### Issue 1: "No loans in database"

**Run:**
```powershell
.\test-loan-with-photos.ps1
```

### Issue 2: "All loans without photos"

**Cause:** Viewing old loans

**Solution:** Submit NEW loan:
```powershell
.\test-loan-with-photos.ps1
```

Or as customer in browser with actual photos.

### Issue 3: Console shows photos but screen doesn't

**Try:**
1. Hard refresh (Ctrl + Shift + R)
2. Clear browser cache
3. Try different browser
4. Check console for errors
5. Check if images are too large

### Issue 4: Photos show as broken images

**Console shows:**
```
Failed to load photo: data:image/jpeg;base64,/9j/4AAQ...
```

**Cause:** Invalid base64 or corrupted data

**Solution:**
- Re-upload photos as customer
- Use different image format (JPG instead of PNG)
- Use smaller images

---

## Verification Checklist

Run through this checklist:

- [ ] Run `.\check-photos-in-db.ps1`
- [ ] At least 1 loan has photos in database
- [ ] Staff console shows `📸 Loans with photos: 1` or more
- [ ] Click on loan with `photoCount: 2`
- [ ] Console shows `🔍 Selected loan for verification`
- [ ] Console shows `📸 Photo details`
- [ ] Console shows `isBase64: true`
- [ ] Photo thumbnails appear on screen
- [ ] Can click photo to view in modal

**If ALL checked ✅:** Photos are working!

**If ANY unchecked ❌:** That's where the problem is!

---

## Quick Fix Commands

```powershell
# 1. Check what's in database
.\check-photos-in-db.ps1

# 2. If no photos found, submit test loan
.\test-loan-with-photos.ps1

# 3. Check again
.\check-photos-in-db.ps1

# 4. Should now show loans with photos
```

---

## Summary

**Most likely issue:** Viewing OLD loans without photos

**Solution:** 
1. Run `.\check-photos-in-db.ps1`
2. If shows "NO LOANS WITH PHOTOS", run `.\test-loan-with-photos.ps1`
3. View the NEWEST loan in staff interface
4. Photos should appear

**If photos are in database but not showing:**
- Hard refresh browser
- Check console for errors
- Verify you're viewing the correct loan (newest one)

Run the diagnostic script now! 🔍

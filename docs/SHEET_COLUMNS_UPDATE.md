# Google Sheets Column Updates

## ⚠️ Important: Update Your Google Sheets

You need to update your Google Sheets structure to match the new columns. Here's what changed:

---

## 📋 Clients Sheet

**Old Structure (6 columns):**
```
A: id
B: name
C: contact
D: notes
E: ordersCount
F: createdAt
```

**New Structure (7 columns):**
```
A: id
B: name
C: contact
D: notes
E: measurements  ← NEW COLUMN
F: ordersCount
G: createdAt
```

### How to Update:
1. Open your Google Sheet
2. Go to the **Clients** tab
3. Insert a new column **after column D (notes)**
4. Add header: `measurements` in row 1, column E
5. Move `ordersCount` to column F
6. Move `createdAt` to column G

---

## 📦 Orders Sheet

**Old Structure (9 columns):**
```
A: id
B: clientId
C: clientName
D: description
E: amount
F: stage (was number 1-10)
G: imageUrl
H: createdAt
I: updatedAt
```

**New Structure (11 columns):**
```
A: id
B: clientId
C: clientName
D: description
E: amount
F: stage (now: "Consultation", "Sewing", or "Done")  ← CHANGED
G: paid  ← NEW COLUMN
H: paidPercentage  ← NEW COLUMN
I: imageUrl
J: createdAt
K: updatedAt
```

### How to Update:
1. Open your Google Sheet
2. Go to the **Orders** tab
3. **Update column F (stage)**: Change any numeric values to one of: `Consultation`, `Sewing`, or `Done`
4. Insert **two new columns** after column F (stage):
   - Column G: `paid` (number)
   - Column H: `paidPercentage` (number, 0-100)
5. Move `imageUrl` to column I
6. Move `createdAt` to column J
7. Move `updatedAt` to column K

---

## 📝 Quick Reference

### Clients Sheet Headers (Row 1):
```
id | name | contact | notes | measurements | ordersCount | createdAt
```

### Orders Sheet Headers (Row 1):
```
id | clientId | clientName | description | amount | stage | paid | paidPercentage | imageUrl | createdAt | updatedAt
```

---

## ✅ Verification

After updating your sheets:

1. **Test adding a client** - should include measurements field
2. **Test adding an order** - should show:
   - Client dropdown (searchable)
   - Stage dropdown (Consultation/Sewing/Done)
   - Paid amount field
   - Paid percentage field (auto-calculated)

3. **Check existing data**:
   - Old orders with numeric stages need to be updated manually
   - Or they'll default to "Consultation"

---

## 🔄 Migration Script (Optional)

If you have existing data, you can use this Google Sheets formula to convert old stage numbers:

**In Orders sheet, column F:**
```excel
=IF(ISNUMBER(F2), 
  IF(F2<=3, "Consultation", 
    IF(F2<=7, "Sewing", "Done")), 
  F2)
```

This converts:
- Stages 1-3 → "Consultation"
- Stages 4-7 → "Sewing"  
- Stages 8-10 → "Done"

---

## 📊 Summary of Changes

| Sheet | Old Columns | New Columns | Changes |
|-------|-------------|--------------|---------|
| Clients | 6 | 7 | Added `measurements` |
| Orders | 9 | 11 | Changed `stage` type, added `paid` and `paidPercentage` |

---

**Note**: Make sure to update your sheets before using the app, or you may encounter errors when reading/writing data.


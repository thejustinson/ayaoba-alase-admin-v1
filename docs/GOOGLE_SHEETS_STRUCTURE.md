# Google Sheets Data Structure

This document outlines the exact structure your Google Sheet needs to have for the app to work correctly.

## Sheet Organization

Your Google Sheet should have **3 main tabs** (sheets):

1. **Orders** - All order records
2. **Clients** - All client records  
3. **Expenses** - All expense records

## Tab 1: Orders

**Range**: `Orders!A:I`

| Column | Header | Type | Description | Example |
|--------|--------|------|-------------|---------|
| A | id | String | Unique order ID | `1705123456789` |
| B | clientId | String | Reference to client ID | `1` |
| C | clientName | String | Client's full name | `Amina Bello` |
| D | description | String | Order description | `Custom wedding dress` |
| E | amount | Number | Order amount in Naira | `150000` |
| F | stage | Number | Order stage (1-10) | `3` |
| G | imageUrl | String | Google Drive image URL | `https://drive.google.com/...` |
| H | createdAt | String | ISO date string | `2024-01-20T10:30:00.000Z` |
| I | updatedAt | String | ISO date string | `2024-02-15T14:20:00.000Z` |

**Header Row Example:**
```
id | clientId | clientName | description | amount | stage | imageUrl | createdAt | updatedAt
```

**Data Row Example:**
```
1705123456789 | 1 | Amina Bello | Custom wedding dress | 150000 | 3 | https://drive.google.com/file/d/... | 2024-01-20T10:30:00.000Z | 2024-02-15T14:20:00.000Z
```

## Tab 2: Clients

**Range**: `Clients!A:F`

| Column | Header | Type | Description | Example |
|--------|--------|------|-------------|---------|
| A | id | String | Unique client ID | `1` |
| B | name | String | Client's full name | `Amina Bello` |
| C | contact | String | Phone number | `08012345678` |
| D | notes | String | Additional notes | `Prefers evening fittings` |
| E | ordersCount | Number | Number of orders | `5` |
| F | createdAt | String | ISO date string | `2024-01-15T09:00:00.000Z` |

**Header Row Example:**
```
id | name | contact | notes | ordersCount | createdAt
```

**Data Row Example:**
```
1 | Amina Bello | 08012345678 | Prefers evening fittings | 5 | 2024-01-15T09:00:00.000Z
```

## Tab 3: Expenses

**Range**: `Expenses!A:E`

| Column | Header | Type | Description | Example |
|--------|--------|------|-------------|---------|
| A | id | String | Unique expense ID | `1705123456789` |
| B | description | String | Expense description | `Fabric purchase` |
| C | amount | Number | Expense amount in Naira | `120000` |
| D | category | String | Expense category | `Materials` |
| E | date | String | Date (YYYY-MM-DD) | `2024-02-01` |

**Header Row Example:**
```
id | description | amount | category | date
```

**Data Row Example:**
```
1705123456789 | Fabric purchase | 120000 | Materials | 2024-02-01
```

## Important Notes

1. **Header Row Required**: The first row of each sheet must contain the exact column headers shown above.

2. **Data Starts at Row 2**: All data rows start from row 2 (row 1 is headers).

3. **ID Format**: IDs are typically timestamps (e.g., `Date.now().toString()`) but can be any unique string.

4. **Date Format**: 
   - `createdAt` and `updatedAt` use ISO 8601 format: `2024-01-20T10:30:00.000Z`
   - `date` in Expenses uses simple format: `2024-02-01`

5. **Empty Cells**: Optional fields (like `notes`, `imageUrl`) can be empty strings.

6. **Sheet Names**: The sheet tab names must be exactly:
   - `Orders` (case-sensitive)
   - `Clients` (case-sensitive)
   - `Expenses` (case-sensitive)

## Creating the Sheet Template

1. Create a new Google Sheet
2. Rename the first tab to `Orders`
3. Add the header row with all 9 columns
4. Create a new tab named `Clients`
5. Add the header row with all 6 columns
6. Create a new tab named `Expenses`
7. Add the header row with all 5 columns

## Sample Data

You can start with empty sheets (just headers) or add sample data:

**Orders Sample:**
```
id | clientId | clientName | description | amount | stage | imageUrl | createdAt | updatedAt
1 | 1 | Amina Bello | Custom wedding dress | 150000 | 3 | | 2024-01-20T10:30:00.000Z | 2024-02-15T14:20:00.000Z
```

**Clients Sample:**
```
id | name | contact | notes | ordersCount | createdAt
1 | Amina Bello | 08012345678 | Prefers evening fittings | 1 | 2024-01-15T09:00:00.000Z
```

**Expenses Sample:**
```
id | description | amount | category | date
1 | Fabric purchase | 120000 | Materials | 2024-02-01
```

## Validation

After setting up, test by:
1. Adding a client via the app
2. Checking the `Clients` sheet - new row should appear
3. Adding an order
4. Checking the `Orders` sheet - new row should appear

If data doesn't appear, check:
- Service account has Editor access to the sheet
- Sheet ID is correct in `.env.local`
- Sheet tab names match exactly (case-sensitive)
- Headers are in the correct order


# Google Sheets API Integration Guide

This guide explains how to connect the AyaOba Alase Admin app to Google Sheets for data storage.

## Prerequisites

1. Google Cloud Project with Sheets API enabled
2. Service Account credentials (JSON file)
3. A Google Sheet with the required structure

## Setup Steps

### 1. Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select an existing one
3. Enable the **Google Sheets API** and **Google Drive API**

### 2. Create Service Account

1. Navigate to **IAM & Admin** > **Service Accounts**
2. Click **Create Service Account**
3. Name it (e.g., "ayaoba-alase-admin")
4. Grant it **Editor** role
5. Click **Done**

### 3. Generate Credentials

1. Click on the created service account
2. Go to **Keys** tab
3. Click **Add Key** > **Create new key**
4. Choose **JSON** format
5. Download the JSON file
6. Save it as `google-credentials.json` in your project root (add to `.gitignore`!)

### 4. Share Google Sheet with Service Account

1. Open your Google Sheet
2. Click **Share** button
3. Add the service account email (found in the JSON file as `client_email`)
4. Give it **Editor** access
5. Copy the Sheet ID from the URL:
   ```
   https://docs.google.com/spreadsheets/d/SHEET_ID_HERE/edit
   ```

### 5. Set Up Environment Variables

Add to your `.env.local`:

```env
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id_here
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
```

## Google Sheet Structure

Your Google Sheet should have the following sheets (tabs):

### 1. **Clients** Sheet
| A (id) | B (name) | C (contact) | D (notes) | E (ordersCount) | F (createdAt) |
|--------|----------|-------------|-----------|-----------------|---------------|
| 1      | Amina Bello | 08012345678 | Prefers evening fittings | 5 | 2024-01-15 |

### 2. **Orders** Sheet
| A (id) | B (clientId) | C (clientName) | D (description) | E (amount) | F (stage) | G (imageUrl) | H (createdAt) | I (updatedAt) |
|--------|--------------|----------------|-----------------|------------|-----------|--------------|---------------|---------------|
| 1      | 1 | Amina Bello | Custom wedding dress | 150000 | 3 | https://... | 2024-01-20 | 2024-02-15 |

### 3. **Expenses** Sheet
| A (id) | B (description) | C (amount) | D (category) | E (date) |
|--------|-----------------|------------|---------------|----------|
| 1      | Fabric purchase | 120000 | Materials | 2024-02-01 |

### 4. **Settings** Sheet (Optional)
| A (key) | B (value) |
|---------|-----------|
| lastOrderId | 3 |
| lastClientId | 3 |

## Installation

Install the Google APIs client library:

```bash
npm install googleapis
```

## Implementation

See `lib/sheets.ts` for the implementation structure. The file contains placeholder functions that need to be connected to the actual Google Sheets API.

## Usage Example

```typescript
import { getOrders, addOrder } from '@/lib/sheets';

// Get all orders
const orders = await getOrders();

// Add a new order
const newOrder = await addOrder({
  clientId: '1',
  clientName: 'Amina Bello',
  description: 'Custom dress',
  amount: 150000,
  stage: 1,
});
```

## Security Notes

- **Never commit** `google-credentials.json` to git
- Use environment variables for sensitive data
- In production, consider using Google Cloud Secret Manager
- The service account should have minimal required permissions

## Troubleshooting

### Error: "The caller does not have permission"
- Make sure you shared the Google Sheet with the service account email
- Verify the service account has Editor access

### Error: "API key not valid"
- Check that Google Sheets API is enabled in your project
- Verify the credentials JSON file is correct

### Error: "Spreadsheet not found"
- Verify the `GOOGLE_SHEETS_SPREADSHEET_ID` is correct
- Check that the sheet ID is in the URL format: `/d/SHEET_ID/edit`


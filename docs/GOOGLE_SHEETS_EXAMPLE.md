# Google Sheets Integration - Quick Start Example

## Step-by-Step Setup

### 1. Install Dependencies

```bash
npm install googleapis
```

### 2. Create Google Sheet Template

Create a Google Sheet with these tabs:

**Tab 1: Orders**
```
| id | clientId | clientName | description | amount | stage | imageUrl | createdAt | updatedAt |
|----|----------|------------|-------------|--------|-------|----------|-----------|-----------|
```

**Tab 2: Clients**
```
| id | name | contact | notes | ordersCount | createdAt |
|----|------|---------|-------|-------------|-----------|
```

**Tab 3: Expenses**
```
| id | description | amount | category | date |
|----|-------------|--------|----------|------|
```

### 3. Get Credentials

1. Download service account JSON from Google Cloud Console
2. Save as `google-credentials.json` in project root
3. Add to `.gitignore`:
   ```
   google-credentials.json
   .env.local
   ```

### 4. Configure Environment

Create `.env.local`:
```env
GOOGLE_SHEETS_SPREADSHEET_ID=your_sheet_id_here
GOOGLE_APPLICATION_CREDENTIALS=./google-credentials.json
```

### 5. Share Sheet with Service Account

1. Open your Google Sheet
2. Click **Share**
3. Add the service account email (from JSON file: `client_email`)
4. Give **Editor** access

### 6. Update Your Pages

Replace mock data with API calls:

**Example: Clients Page**

```typescript
'use client';

import { useEffect, useState } from 'react';
import { getClients, addClient } from '@/lib/sheets';
import { Client } from '@/lib/types';

export default function ClientsPage() {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      setLoading(true);
      const data = await getClients();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    try {
      const newClient = await addClient(clientData);
      setClients([...clients, newClient]);
    } catch (error) {
      console.error('Error adding client:', error);
    }
  };

  // ... rest of component
}
```

**Note**: Since these are server-side functions, you'll need to create API routes or use Server Actions.

## Using Server Actions (Recommended)

Create `app/api/clients/route.ts`:

```typescript
import { NextResponse } from 'next/server';
import { getClients, addClient } from '@/lib/sheets';

export async function GET() {
  try {
    const clients = await getClients();
    return NextResponse.json(clients);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const client = await addClient(body);
    return NextResponse.json(client);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to add client' }, { status: 500 });
  }
}
```

Then in your component:

```typescript
const loadClients = async () => {
  const response = await fetch('/api/clients');
  const data = await response.json();
  setClients(data);
};
```

## Testing

1. Start your dev server: `npm run dev`
2. Navigate to Clients page
3. Add a new client
4. Check your Google Sheet - the data should appear!

## Troubleshooting

- **"Permission denied"**: Make sure you shared the sheet with the service account email
- **"Sheet not found"**: Verify the `GOOGLE_SHEETS_SPREADSHEET_ID` is correct
- **"API not enabled"**: Enable Google Sheets API in Google Cloud Console


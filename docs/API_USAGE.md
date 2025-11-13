# API Routes Usage Guide

The app includes API routes to interact with Google Sheets. Here's how to use them:

## Clients API

### Get All Clients
```typescript
const response = await fetch('/api/clients');
const clients = await response.json();
```

### Add Client
```typescript
const response = await fetch('/api/clients', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Amina Bello',
    contact: '08012345678',
    notes: 'VIP client',
    ordersCount: 0,
  }),
});
const newClient = await response.json();
```

### Update Client
```typescript
const response = await fetch('/api/clients', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    id: '123',
    name: 'Updated Name',
    contact: '08012345678',
  }),
});
const updatedClient = await response.json();
```

### Delete Client
```typescript
const response = await fetch(`/api/clients?id=${clientId}`, {
  method: 'DELETE',
});
```

## Orders API

### Get All Orders
```typescript
const response = await fetch('/api/orders');
const orders = await response.json();
```

### Add Order
```typescript
const response = await fetch('/api/orders', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    clientId: '1',
    clientName: 'Amina Bello',
    description: 'Custom wedding dress',
    amount: 150000,
    stage: 1,
    imageUrl: 'https://...',
  }),
});
const newOrder = await response.json();
```

### Update Order
```typescript
const response = await fetch('/api/orders', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    id: '123',
    stage: 5,
    amount: 200000,
  }),
});
const updatedOrder = await response.json();
```

### Delete Order
```typescript
const response = await fetch(`/api/orders?id=${orderId}`, {
  method: 'DELETE',
});
```

## Expenses API

### Get All Expenses
```typescript
const response = await fetch('/api/expenses');
const expenses = await response.json();
```

### Add Expense
```typescript
const response = await fetch('/api/expenses', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    description: 'Fabric purchase',
    amount: 120000,
    category: 'Materials',
    date: '2024-02-01',
  }),
});
const newExpense = await response.json();
```

### Delete Expense
```typescript
const response = await fetch(`/api/expenses?id=${expenseId}`, {
  method: 'DELETE',
});
```

## Finances API

### Get Finance Summary
```typescript
const response = await fetch('/api/finances');
const summary = await response.json();
// Returns: { totalIncome, totalExpenses, netProfit, pendingBalances }
```

## Error Handling

All API routes return errors in this format:
```json
{
  "error": "Error message here"
}
```

Always check for errors:
```typescript
const response = await fetch('/api/clients');
const data = await response.json();

if (!response.ok) {
  console.error('Error:', data.error);
  return;
}

// Use data...
```

## Integration Example

Here's how to update the Clients page to use the API:

```typescript
'use client';

import { useEffect, useState } from 'react';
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
      const response = await fetch('/api/clients');
      if (!response.ok) throw new Error('Failed to load clients');
      const data = await response.json();
      setClients(data);
    } catch (error) {
      console.error('Error loading clients:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = async (clientData: Omit<Client, 'id' | 'createdAt'>) => {
    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(clientData),
      });
      if (!response.ok) throw new Error('Failed to add client');
      const newClient = await response.json();
      setClients([...clients, newClient]);
    } catch (error) {
      console.error('Error adding client:', error);
      alert('Failed to add client');
    }
  };

  // ... rest of component
}
```


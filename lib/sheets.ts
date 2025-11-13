// Google Sheets API integration
// Install: npm install googleapis

import { google } from 'googleapis';
import { Order, Client, Expense } from './types';

// Initialize Google Sheets client
let sheets: any = null;

async function getSheetsClient() {
  if (sheets) return sheets;

  try {
    let credentials;
    
    // Option 1: Read from environment variable (production)
    // This is the recommended approach for cloud platforms (Vercel, Netlify, etc.)
    if (process.env.GOOGLE_CREDENTIALS_JSON) {
      try {
        credentials = JSON.parse(process.env.GOOGLE_CREDENTIALS_JSON);
      } catch (parseError) {
        console.error('Error parsing GOOGLE_CREDENTIALS_JSON:', parseError);
        throw new Error('Invalid GOOGLE_CREDENTIALS_JSON format');
      }
    }
    // Option 2: Read from file (local development)
    else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
      const fs = require('fs');
      const path = require('path');
      const credsPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
      const fullPath = path.resolve(process.cwd(), credsPath);
      
      if (!fs.existsSync(fullPath)) {
        throw new Error(`Credentials file not found: ${fullPath}`);
      }
      
      credentials = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
    }
    else {
      throw new Error(
        'Google credentials not configured. ' +
        'Set either GOOGLE_CREDENTIALS_JSON (production) or ' +
        'GOOGLE_APPLICATION_CREDENTIALS (local development)'
      );
    }

    const auth = new google.auth.GoogleAuth({
      credentials: credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    });

    const authClient = await auth.getClient();
    sheets = google.sheets({ version: 'v4', auth: authClient as any });
    return sheets;
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error);
    throw error;
  }
}

const SPREADSHEET_ID = process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '';

// Helper function to convert row array to object
function rowToClient(row: any[]): Client {
  return {
    id: row[0] || '',
    name: row[1] || '',
    contact: row[2] || '',
    notes: row[3] || '',
    measurements: row[4] || '',
    ordersCount: parseInt(row[5] || '0'),
    createdAt: row[6] || new Date().toISOString(),
  };
}

function rowToOrder(row: any[]): Order {
  return {
    id: row[0] || '',
    clientId: row[1] || '',
    clientName: row[2] || '',
    description: row[3] || '',
    amount: parseFloat(row[4] || '0'),
    stage: (row[5] || 'Consultation') as 'Consultation' | 'Sewing' | 'Done',
    paid: parseFloat(row[6] || '0'),
    paidPercentage: parseFloat(row[7] || '0'),
    imageUrl: row[8] || '',
    createdAt: row[9] || new Date().toISOString(),
    updatedAt: row[10] || new Date().toISOString(),
  };
}

function rowToExpense(row: any[]): Expense {
  return {
    id: row[0] || '',
    description: row[1] || '',
    amount: parseFloat(row[2] || '0'),
    category: row[3] || '',
    date: row[4] || new Date().toISOString().split('T')[0],
  };
}

// ==================== ORDERS ====================

export async function getOrders(): Promise<Order[]> {
  try {
    const client = await getSheetsClient();
    const response = await client.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Orders!A2:K', // Skip header row, now goes to column K
    });

    const rows = response.data.values || [];
    return rows.map(rowToOrder);
  } catch (error) {
    console.error('Error fetching orders:', error);
    // Return empty array if API is not configured
    if (!SPREADSHEET_ID) return [];
    throw error;
  }
}

export async function addOrder(order: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>): Promise<Order> {
  try {
    const client = await getSheetsClient();
    const id = Date.now().toString();
    const now = new Date().toISOString();

    const newOrder: Order = {
      ...order,
      id,
      createdAt: now,
      updatedAt: now,
    };

    await client.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Orders!A:K',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          newOrder.id,
          newOrder.clientId,
          newOrder.clientName,
          newOrder.description,
          newOrder.amount,
          newOrder.stage,
          newOrder.paid || 0,
          newOrder.paidPercentage || 0,
          newOrder.imageUrl || '',
          newOrder.createdAt,
          newOrder.updatedAt,
        ]],
      },
    });

    return newOrder;
  } catch (error) {
    console.error('Error adding order:', error);
    throw error;
  }
}

export async function updateOrder(id: string, updates: Partial<Order>): Promise<Order> {
  try {
    const client = await getSheetsClient();
    
    // First, get all orders to find the row
    const orders = await getOrders();
    const orderIndex = orders.findIndex(o => o.id === id);
    
    if (orderIndex === -1) {
      throw new Error(`Order with id ${id} not found`);
    }

    const updatedOrder: Order = {
      ...orders[orderIndex],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    // Update the row (rowIndex + 2 because: 1 for header, 1 for 0-based index)
    const rowIndex = orderIndex + 2;

    await client.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `Orders!A${rowIndex}:K${rowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          updatedOrder.id,
          updatedOrder.clientId,
          updatedOrder.clientName,
          updatedOrder.description,
          updatedOrder.amount,
          updatedOrder.stage,
          updatedOrder.paid || 0,
          updatedOrder.paidPercentage || 0,
          updatedOrder.imageUrl || '',
          updatedOrder.createdAt,
          updatedOrder.updatedAt,
        ]],
      },
    });

    return updatedOrder;
  } catch (error) {
    console.error('Error updating order:', error);
    throw error;
  }
}

export async function deleteOrder(id: string): Promise<void> {
  try {
    const client = await getSheetsClient();
    
    // Get all orders to find the row
    const orders = await getOrders();
    const orderIndex = orders.findIndex(o => o.id === id);
    
    if (orderIndex === -1) {
      throw new Error(`Order with id ${id} not found`);
    }

    // Delete the row (rowIndex + 2 because: 1 for header, 1 for 0-based index)
    const rowIndex = orderIndex + 2;

    await client.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: 0, // Assuming Orders is the first sheet, adjust if needed
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex,
            },
          },
        }],
      },
    });
  } catch (error) {
    console.error('Error deleting order:', error);
    throw error;
  }
}

// ==================== CLIENTS ====================

export async function getClients(): Promise<Client[]> {
  try {
    const client = await getSheetsClient();
    const response = await client.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Clients!A2:G', // Skip header row, now goes to column G
    });

    const rows = response.data.values || [];
    return rows.map(rowToClient);
  } catch (error) {
    console.error('Error fetching clients:', error);
    if (!SPREADSHEET_ID) return [];
    throw error;
  }
}

export async function addClient(clientData: Omit<Client, 'id' | 'createdAt'>): Promise<Client> {
  try {
    const client = await getSheetsClient();
    const id = Date.now().toString();
    const now = new Date().toISOString();

    const newClient: Client = {
      ...clientData,
      id,
      createdAt: now,
    };

    await client.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Clients!A:G',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          newClient.id,
          newClient.name,
          newClient.contact,
          newClient.notes || '',
          newClient.measurements || '',
          newClient.ordersCount || 0,
          newClient.createdAt,
        ]],
      },
    });

    return newClient;
  } catch (error) {
    console.error('Error adding client:', error);
    throw error;
  }
}

export async function updateClient(id: string, updates: Partial<Client>): Promise<Client> {
  try {
    const client = await getSheetsClient();
    
    const clients = await getClients();
    const clientIndex = clients.findIndex(c => c.id === id);
    
    if (clientIndex === -1) {
      throw new Error(`Client with id ${id} not found`);
    }

    const updatedClient: Client = {
      ...clients[clientIndex],
      ...updates,
    };

    const rowIndex = clientIndex + 2;

    await client.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `Clients!A${rowIndex}:G${rowIndex}`,
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          updatedClient.id,
          updatedClient.name,
          updatedClient.contact,
          updatedClient.notes || '',
          updatedClient.measurements || '',
          updatedClient.ordersCount || 0,
          updatedClient.createdAt,
        ]],
      },
    });

    return updatedClient;
  } catch (error) {
    console.error('Error updating client:', error);
    throw error;
  }
}

export async function deleteClient(id: string): Promise<void> {
  try {
    const client = await getSheetsClient();
    
    const clients = await getClients();
    const clientIndex = clients.findIndex(c => c.id === id);
    
    if (clientIndex === -1) {
      throw new Error(`Client with id ${id} not found`);
    }

    const rowIndex = clientIndex + 2;

    await client.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: 1, // Assuming Clients is the second sheet, adjust if needed
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex,
            },
          },
        }],
      },
    });
  } catch (error) {
    console.error('Error deleting client:', error);
    throw error;
  }
}

// ==================== EXPENSES ====================

export async function getExpenses(): Promise<Expense[]> {
  try {
    const client = await getSheetsClient();
    const response = await client.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Expenses!A2:E', // Skip header row
    });

    const rows = response.data.values || [];
    return rows.map(rowToExpense);
  } catch (error) {
    console.error('Error fetching expenses:', error);
    if (!SPREADSHEET_ID) return [];
    throw error;
  }
}

export async function addExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
  try {
    const client = await getSheetsClient();
    const id = Date.now().toString();

    const newExpense: Expense = {
      ...expense,
      id,
    };

    await client.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: 'Expenses!A:E',
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [[
          newExpense.id,
          newExpense.description,
          newExpense.amount,
          newExpense.category || '',
          newExpense.date,
        ]],
      },
    });

    return newExpense;
  } catch (error) {
    console.error('Error adding expense:', error);
    throw error;
  }
}

export async function deleteExpense(id: string): Promise<void> {
  try {
    const client = await getSheetsClient();
    
    const expenses = await getExpenses();
    const expenseIndex = expenses.findIndex(e => e.id === id);
    
    if (expenseIndex === -1) {
      throw new Error(`Expense with id ${id} not found`);
    }

    const rowIndex = expenseIndex + 2;

    await client.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      requestBody: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: 2, // Assuming Expenses is the third sheet, adjust if needed
              dimension: 'ROWS',
              startIndex: rowIndex - 1,
              endIndex: rowIndex,
            },
          },
        }],
      },
    });
  } catch (error) {
    console.error('Error deleting expense:', error);
    throw error;
  }
}

// ==================== FINANCE SUMMARY ====================

export async function getFinanceSummary(): Promise<{
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  pendingBalances: number;
}> {
  try {
    const [orders, expenses] = await Promise.all([
      getOrders(),
      getExpenses(),
    ]);

    // Income is only the paid amounts, not total order amounts
    const totalIncome = orders.reduce((sum, order) => sum + (order.paid || 0), 0);
    const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const netProfit = totalIncome - totalExpenses;
    
    // Calculate pending balances (orders not in "Done" stage are pending)
    const pendingBalances = orders
      .filter(order => order.stage !== 'Done')
      .reduce((sum, order) => sum + (order.amount - (order.paid || 0)), 0);

    return {
      totalIncome,
      totalExpenses,
      netProfit,
      pendingBalances,
    };
  } catch (error) {
    console.error('Error calculating finance summary:', error);
    return {
      totalIncome: 0,
      totalExpenses: 0,
      netProfit: 0,
      pendingBalances: 0,
    };
  }
}

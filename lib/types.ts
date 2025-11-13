export interface Client {
  id: string;
  name: string;
  contact: string;
  notes?: string;
  measurements?: string;
  ordersCount?: number;
  createdAt: string;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  description: string;
  amount: number;
  stage: 'Consultation' | 'Sewing' | 'Done';
  paid: number; // Amount paid
  paidPercentage: number; // Percentage paid (0-100)
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category?: string;
  date: string;
}

export interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  pendingBalances: number;
}


// Transaction Types for Budgeting App

export enum TransactionType {
  EXPENSE = 'EXPENSE',
  INCOME = 'INCOME',
  TRANSFER = 'TRANSFER',
}

export enum RecurringFrequency {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY',
  MONTHLY = 'MONTHLY',
  YEARLY = 'YEARLY',
}

export interface TransactionFormData {
  id?: string;
  type: TransactionType;
  amount: number;
  currency: string;
  date: Date;
  accountId: string;
  destinationAccountId?: string; // Required for TRANSFER
  categoryId?: string; // Required for EXPENSE/INCOME
  merchant?: string;
  description?: string;
  tags?: string[];
  notes?: string;
  receiptFile?: File;
  isRecurring: boolean;
  recurringFrequency?: RecurringFrequency;
  recurringInterval?: number;
  recurringEndDate?: Date;
}

export interface Transaction {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  currency: string;
  transactionDate: Date;
  accountId: string;
  destinationAccountId?: string;
  categoryId?: string;
  merchant?: string;
  description?: string;
  tags?: string[];
  notes?: string;
  receiptUrl?: string;
  isRecurring: boolean;
  recurringFrequency?: RecurringFrequency;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecurringRule {
  id: string;
  transactionId: string;
  userId: string;
  frequency: RecurringFrequency;
  intervalValue: number;
  endDate?: Date;
  nextOccurrence: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Database row types (snake_case to match Supabase)
export interface TransactionRow {
  id: string;
  user_id: string;
  account_id: string;
  destination_account_id?: string | null;
  transaction_type: 'EXPENSE' | 'INCOME' | 'TRANSFER';
  amount: number;
  currency: string;
  category_id?: string | null;
  merchant?: string | null;
  description?: string | null;
  transaction_date: string;
  is_recurring: boolean;
  recurring_frequency?: string | null;
  receipt_url?: string | null;
  is_verified: boolean;
  tags?: string[] | null;
  notes?: string | null;
  created_at: string;
  updated_at: string;
}

export interface RecurringRuleRow {
  id: string;
  transaction_id: string;
  user_id: string;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  interval_value: number;
  end_date?: string | null;
  next_occurrence: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

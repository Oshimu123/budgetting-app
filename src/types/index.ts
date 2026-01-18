// Dashboard Types

// Widget identifiers
export type WidgetId =
  | 'netWorth'
  | 'monthlyOverview'
  | 'accounts'
  | 'transactions'
  | 'budgets'
  | 'goals'
  | 'bills'
  | 'aiInsights';

// Layout configuration for react-grid-layout
export interface LayoutItem {
  i: string;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
}

export interface DashboardLayout {
  lg: LayoutItem[];
  md: LayoutItem[];
  sm: LayoutItem[];
}

export interface WidgetConfig {
  id: WidgetId;
  title: string;
  description: string;
  visible: boolean;
}

export type LayoutPreset = 'simple' | 'advanced' | 'investor';

export interface DashboardState {
  layout: DashboardLayout;
  widgets: WidgetConfig[];
  preset: LayoutPreset;
  theme: 'light' | 'dark';
}

// Net Worth Data
export interface NetWorthData {
  totalAssets: number;
  totalLiabilities: number;
  netWorth: number;
  percentageChange: number;
  trend: NetWorthTrendPoint[];
}

export interface NetWorthTrendPoint {
  date: string;
  netWorth: number;
}

// Monthly Overview Data
export interface MonthlyOverviewData {
  incomeMTD: number;
  expensesMTD: number;
  difference: number;
  percentageVsLastMonth: number;
  budgetLimit: number;
  budgetUsed: number;
}

// Account
export * from './account';

// Transaction
export interface Transaction {
  id: string;
  date: Date;
  merchant: string;
  amount: number;
  type: 'income' | 'expense';
  category: string;
  categoryIcon?: string;
  accountId: string;
}

// Budget
export interface Budget {
  id: string;
  category: string;
  categoryIcon?: string;
  spent: number;
  total: number;
  remaining: number;
  percentUsed: number;
}

// Goal
export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  percentComplete: number;
  daysRemaining: number;
  dueDate: Date;
  icon?: string;
}

// Bill
export interface Bill {
  id: string;
  name: string;
  amount: number;
  dueDate: Date;
  isPaid: boolean;
  paymentMethod: 'card' | 'bank' | 'paypal' | 'other';
  icon?: string;
}

// AI Insights
export interface AIInsight {
  id: string;
  message: string;
  createdAt: Date;
  type: 'tip' | 'warning' | 'info';
}

// User for header
export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

// Notification
export interface Notification {
  id: string;
  message: string;
  type: 'info' | 'warning' | 'success';
  read: boolean;
  createdAt: Date;
}

// Investments
export * from './investments';


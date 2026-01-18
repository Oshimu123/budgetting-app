// Mock Data for Dashboard Widgets

import type {
  NetWorthData,
  MonthlyOverviewData,
  Account,
  Transaction,
  Budget,
  Goal,
  Bill,
  AIInsight,
  DashboardUser,
  Notification,
} from '@/types';
import { AccountType, UpdateFrequency } from '@/types/account';

// Generate last 30 days of net worth data
const generateNetWorthTrend = () => {
  const data = [];
  let baseValue = 45000;
  const today = new Date();
  
  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    baseValue += (Math.random() - 0.4) * 500;
    data.push({
      date: date.toISOString().split('T')[0],
      netWorth: Math.round(baseValue * 100) / 100,
    });
  }
  return data;
};

export const mockNetWorthData: NetWorthData = {
  totalAssets: 52340.50,
  totalLiabilities: 4250.00,
  netWorth: 48090.50,
  percentageChange: 3.2,
  trend: generateNetWorthTrend(),
};

export const mockMonthlyOverview: MonthlyOverviewData = {
  incomeMTD: 4850.00,
  expensesMTD: 2340.75,
  difference: 2509.25,
  percentageVsLastMonth: 12,
  budgetLimit: 3500,
  budgetUsed: 2340.75,
};

export const mockAccounts: Account[] = [
  {
    id: '1',
    name: 'Main Checking',
    type: AccountType.CHECKING,
    balance: 8542.30,
    currency: 'EUR',
    isAutoSync: true,
    updateFrequency: UpdateFrequency.DAILY,
    visuals: {
      icon: 'landmark',
      color: '#3B82F6',
    },
  },
  {
    id: '2',
    name: 'Savings Account',
    type: AccountType.SAVINGS,
    balance: 25000.00,
    currency: 'EUR',
    isAutoSync: false,
    updateFrequency: UpdateFrequency.MONTHLY,
    visuals: {
      icon: 'piggy-bank',
      color: '#10B981',
    },
  },
  {
    id: '3',
    name: 'Bitcoin Wallet',
    type: AccountType.INVESTMENT,
    balance: 12450.20,
    currency: 'EUR',
    isAutoSync: true,
    updateFrequency: UpdateFrequency.DAILY, // Assuming hourly available or manual
    visuals: {
      icon: 'bitcoin',
      color: '#F97316',
    },
  },
  {
    id: '4',
    name: 'Cash',
    type: AccountType.CASH,
    balance: 350.00,
    currency: 'EUR',
    isAutoSync: false,
    updateFrequency: UpdateFrequency.MANUAL,
    visuals: {
      icon: 'wallet',
      color: '#10B981',
    },
  },
  {
    id: '5',
    name: 'Credit Card',
    type: AccountType.CREDIT_CARD,
    balance: -1250.00,
    currency: 'EUR',
    isAutoSync: true,
    updateFrequency: UpdateFrequency.DAILY,
    visuals: {
      icon: 'credit-card',
      color: '#8B5CF6',
    },
  },
  {
    id: '6',
    name: 'Investment Portfolio',
    type: AccountType.INVESTMENT,
    balance: 5998.00,
    currency: 'EUR',
    isAutoSync: true,
    updateFrequency: UpdateFrequency.DAILY,
    visuals: {
      icon: 'trending-up',
      color: '#06B6D4',
    },
  },
];

export const mockTransactions: Transaction[] = [
  {
    id: '1',
    date: new Date(),
    merchant: 'Albert Heijn',
    amount: -45.80,
    type: 'expense',
    category: 'Groceries',
    categoryIcon: '🛒',
    accountId: '1',
  },
  {
    id: '2',
    date: new Date(Date.now() - 86400000),
    merchant: 'Salary - ABC Corp',
    amount: 4850.00,
    type: 'income',
    category: 'Salary',
    categoryIcon: '💰',
    accountId: '1',
  },
  {
    id: '3',
    date: new Date(Date.now() - 86400000 * 2),
    merchant: 'Netflix',
    amount: -15.99,
    type: 'expense',
    category: 'Entertainment',
    categoryIcon: '🎬',
    accountId: '5',
  },
  {
    id: '4',
    date: new Date(Date.now() - 86400000 * 2),
    merchant: 'Shell Gas Station',
    amount: -78.50,
    type: 'expense',
    category: 'Transport',
    categoryIcon: '⛽',
    accountId: '1',
  },
  {
    id: '5',
    date: new Date(Date.now() - 86400000 * 3),
    merchant: 'Restaurant De Kas',
    amount: -125.00,
    type: 'expense',
    category: 'Dining',
    categoryIcon: '🍽️',
    accountId: '5',
  },
  {
    id: '6',
    date: new Date(Date.now() - 86400000 * 3),
    merchant: 'Freelance Project',
    amount: 500.00,
    type: 'income',
    category: 'Side Income',
    categoryIcon: '💼',
    accountId: '1',
  },
  {
    id: '7',
    date: new Date(Date.now() - 86400000 * 4),
    merchant: 'Zara',
    amount: -89.95,
    type: 'expense',
    category: 'Shopping',
    categoryIcon: '👕',
    accountId: '5',
  },
  {
    id: '8',
    date: new Date(Date.now() - 86400000 * 5),
    merchant: 'Gym Membership',
    amount: -39.99,
    type: 'expense',
    category: 'Health',
    categoryIcon: '💪',
    accountId: '1',
  },
  {
    id: '9',
    date: new Date(Date.now() - 86400000 * 5),
    merchant: 'Spotify',
    amount: -9.99,
    type: 'expense',
    category: 'Entertainment',
    categoryIcon: '🎵',
    accountId: '5',
  },
  {
    id: '10',
    date: new Date(Date.now() - 86400000 * 6),
    merchant: 'Electric Bill',
    amount: -95.40,
    type: 'expense',
    category: 'Utilities',
    categoryIcon: '⚡',
    accountId: '1',
  },
];

export const mockBudgets: Budget[] = [
  {
    id: '1',
    category: 'Groceries',
    categoryIcon: '🛒',
    spent: 320.50,
    total: 400,
    remaining: 79.50,
    percentUsed: 80.125,
  },
  {
    id: '2',
    category: 'Entertainment',
    categoryIcon: '🎬',
    spent: 145.97,
    total: 200,
    remaining: 54.03,
    percentUsed: 72.985,
  },
  {
    id: '3',
    category: 'Transport',
    categoryIcon: '⛽',
    spent: 178.50,
    total: 250,
    remaining: 71.50,
    percentUsed: 71.4,
  },
  {
    id: '4',
    category: 'Dining',
    categoryIcon: '🍽️',
    spent: 245.00,
    total: 300,
    remaining: 55.00,
    percentUsed: 81.67,
  },
  {
    id: '5',
    category: 'Shopping',
    categoryIcon: '👕',
    spent: 89.95,
    total: 200,
    remaining: 110.05,
    percentUsed: 44.975,
  },
];

export const mockGoals: Goal[] = [
  {
    id: '1',
    name: 'Emergency Fund',
    targetAmount: 10000,
    currentAmount: 7500,
    percentComplete: 75,
    daysRemaining: 120,
    dueDate: new Date(Date.now() + 120 * 86400000),
    icon: '🛡️',
  },
  {
    id: '2',
    name: 'Vacation 2026',
    targetAmount: 3000,
    currentAmount: 1250,
    percentComplete: 41.67,
    daysRemaining: 180,
    dueDate: new Date(Date.now() + 180 * 86400000),
    icon: '✈️',
  },
  {
    id: '3',
    name: 'New Laptop',
    targetAmount: 2000,
    currentAmount: 1800,
    percentComplete: 90,
    daysRemaining: 30,
    dueDate: new Date(Date.now() + 30 * 86400000),
    icon: '💻',
  },
  {
    id: '4',
    name: 'Home Down Payment',
    targetAmount: 50000,
    currentAmount: 12500,
    percentComplete: 25,
    daysRemaining: 730,
    dueDate: new Date(Date.now() + 730 * 86400000),
    icon: '🏠',
  },
];

export const mockBills: Bill[] = [
  {
    id: '1',
    name: 'Rent',
    amount: 1200,
    dueDate: new Date(Date.now() + 3 * 86400000),
    isPaid: false,
    paymentMethod: 'bank',
  },
  {
    id: '2',
    name: 'Internet',
    amount: 49.99,
    dueDate: new Date(Date.now() + 5 * 86400000),
    isPaid: false,
    paymentMethod: 'card',
  },
  {
    id: '3',
    name: 'Phone Bill',
    amount: 35.00,
    dueDate: new Date(Date.now() + 6 * 86400000),
    isPaid: false,
    paymentMethod: 'card',
  },
  {
    id: '4',
    name: 'Insurance',
    amount: 95.50,
    dueDate: new Date(Date.now() + 2 * 86400000),
    isPaid: false,
    paymentMethod: 'bank',
  },
];

export const mockAIInsight: AIInsight = {
  id: '1',
  message: "Based on your spending patterns, you could save €150/month by reducing dining out expenses. Your restaurant spending is 35% higher than last month. Consider meal prepping twice a week to reach your Emergency Fund goal 2 months faster!",
  createdAt: new Date(),
  type: 'tip',
};

export const mockUser: DashboardUser = {
  id: '1',
  name: 'John Doe',
  email: 'john.doe@example.com',
  avatar: undefined,
};

export const mockNotifications: Notification[] = [
  {
    id: '1',
    message: 'Your credit card payment is due in 3 days',
    type: 'warning',
    read: false,
    createdAt: new Date(),
  },
  {
    id: '2',
    message: 'You reached 75% of your Emergency Fund goal!',
    type: 'success',
    read: false,
    createdAt: new Date(Date.now() - 3600000),
  },
  {
    id: '3',
    message: 'New transaction detected: €45.80 at Albert Heijn',
    type: 'info',
    read: true,
    createdAt: new Date(Date.now() - 7200000),
  },
];

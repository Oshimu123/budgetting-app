export enum AccountType {
  CHECKING = 'checking', // Zichtrekening
  SAVINGS = 'savings', // Spaarrekening
  CREDIT_CARD = 'credit_card',
  INVESTMENT = 'investment',
  E_WALLET = 'e_wallet', // PayPal, Revolut, etc.
  GIFT_CARD = 'gift_card',
  CASH = 'cash',
  LOAN = 'loan', // Negative balance capability
}

export interface AccountProvider {
  id: string;
  name: string;
  logoUrl?: string; // Optional URL for provider logo
}

export interface AccountVisuals {
  icon: string;
  color: string;
}

export enum UpdateFrequency {
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  MONTHLY = 'Monthly',
  MANUAL = 'Manual',
}

export interface Account {
  id: string;
  name: string;
  type: AccountType;
  provider?: AccountProvider;
  balance: number;
  currency: string; // ISO code, default EUR
  accountNumber?: string; // Sensitive data (IBAN/Card Number)
  isAutoSync: boolean;
  updateFrequency: UpdateFrequency;
  visuals: AccountVisuals;
}

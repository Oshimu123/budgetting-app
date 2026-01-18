export enum AccountType {
  CHECKING = 'CHECKING', // Zichtrekening
  SAVINGS = 'SAVINGS', // Spaarrekening
  CREDIT_CARD = 'CREDIT_CARD',
  INVESTMENT = 'INVESTMENT',
  E_WALLET = 'E_WALLET', // PayPal, Revolut, etc.
  GIFT_CARD = 'GIFT_CARD',
  CASH = 'CASH',
  LOAN = 'LOAN', // Negative balance capability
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

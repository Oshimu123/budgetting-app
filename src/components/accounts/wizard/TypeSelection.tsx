import React from 'react';
import { AccountType } from '@/types/account';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { 
  CreditCard, 
  Landmark, 
  Wallet, 
  Banknote, 
  PiggyBank, 
  TrendingUp, 
  Gift, 
  HandCoins 
} from 'lucide-react';

interface TypeSelectionProps {
  selectedType: AccountType | null;
  onSelect: (type: AccountType) => void;
}

export const TypeSelection: React.FC<TypeSelectionProps> = ({ selectedType, onSelect }) => {
  const types = [
    { type: AccountType.CHECKING, label: 'Checking', icon: Landmark, description: 'Daily spending & bills' },
    { type: AccountType.SAVINGS, label: 'Savings', icon: PiggyBank, description: 'Set aside for goals' },
    { type: AccountType.CREDIT_CARD, label: 'Credit Card', icon: CreditCard, description: 'Credit & Charge cards' },
    { type: AccountType.INVESTMENT, label: 'Investment', icon: TrendingUp, description: 'Stocks, Crypto, ETFs' },
    { type: AccountType.E_WALLET, label: 'E-Wallet', icon: Wallet, description: 'PayPal, Revolut, Wise' },
    { type: AccountType.CASH, label: 'Cash', icon: Banknote, description: 'Physical cash on hand' },
    { type: AccountType.GIFT_CARD, label: 'Gift Card', icon: Gift, description: 'Prepaid cards & vouchers' },
    { type: AccountType.LOAN, label: 'Loan', icon: HandCoins, description: 'Debts & Mortgages' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {types.map(({ type, label, icon: Icon, description }) => (
        <Card
          key={type}
          className={cn(
            "cursor-pointer hover:border-primary transition-all duration-200 flex flex-col items-center justify-center p-6 text-center space-y-3",
            selectedType === type ? "border-primary bg-primary/5 ring-2 ring-primary/20" : "hover:bg-accent/50"
          )}
          onClick={() => onSelect(type)}
        >
          <div className={cn(
            "p-3 rounded-full bg-background border shadow-sm",
            selectedType === type ? "text-primary" : "text-muted-foreground"
          )}>
            <Icon size={24} />
          </div>
          <div>
            <h3 className="font-medium">{label}</h3>
            <p className="text-xs text-muted-foreground mt-1 max-w-[100px] mx-auto">{description}</p>
          </div>
        </Card>
      ))}
    </div>
  );
};

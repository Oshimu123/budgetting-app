'use client';

import { useState } from 'react';
import { RefreshCw, Grid, List, Landmark, Bitcoin, Wallet, CreditCard, TrendingUp, PiggyBank, Banknote, Gift, HandCoins, Plus } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import { Account, AccountType } from '@/types/account';
import { AddAccountModal } from '@/components/accounts/AddAccountModal';
import { Button } from '@/components/ui/button';

interface AccountsOverviewWidgetProps {
  accounts: Account[];
  isLoading?: boolean;
  onSync?: (accountId: string) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
}

const accountIcons: Record<AccountType, typeof Landmark> = {
  [AccountType.CHECKING]: Landmark,
  [AccountType.SAVINGS]: PiggyBank,
  [AccountType.CREDIT_CARD]: CreditCard,
  [AccountType.INVESTMENT]: TrendingUp,
  [AccountType.E_WALLET]: Wallet,
  [AccountType.CASH]: Banknote,
  [AccountType.GIFT_CARD]: Gift,
  [AccountType.LOAN]: HandCoins,
};

const accountColors: Record<AccountType, string> = {
  [AccountType.CHECKING]: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  [AccountType.SAVINGS]: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  [AccountType.CREDIT_CARD]: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
  [AccountType.INVESTMENT]: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  [AccountType.E_WALLET]: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  [AccountType.CASH]: 'bg-green-500/10 text-green-600 dark:text-green-400',
  [AccountType.GIFT_CARD]: 'bg-pink-500/10 text-pink-600 dark:text-pink-400',
  [AccountType.LOAN]: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

export function AccountsOverviewWidget({ accounts, isLoading, onSync }: AccountsOverviewWidgetProps) {
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [isAddAccountModalOpen, setIsAddAccountModalOpen] = useState(false);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  const headerAction = (
    <div className="flex items-center gap-1">
      <Button 
        size="sm" 
        variant="ghost" 
        className="h-8 w-8 p-0" 
        onClick={() => setIsAddAccountModalOpen(true)}
        title="Add Account"
      >
        <Plus className="h-4 w-4" />
      </Button>
      <div className="h-4 w-px bg-border mx-1" />
      <button
        onClick={() => setViewMode('list')}
        className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-primary/20 text-primary' : 'hover:bg-secondary/80'}`}
      >
        <List className="h-4 w-4" />
      </button>
      <button
        onClick={() => setViewMode('grid')}
        className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-primary/20 text-primary' : 'hover:bg-secondary/80'}`}
      >
        <Grid className="h-4 w-4" />
      </button>

      <AddAccountModal 
        isOpen={isAddAccountModalOpen} 
        onClose={() => setIsAddAccountModalOpen(false)} 
      />
    </div>
  );

  return (
    <WidgetWrapper
      title="Accounts"
      isLoading={isLoading}
      isEmpty={accounts.length === 0}
      emptyMessage="No accounts added yet"
      headerAction={headerAction}
    >
      <div className="space-y-3">
        {/* Total Balance */}
        <div className="p-3 rounded-lg bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20">
          <p className="text-xs text-muted-foreground mb-1">Total Balance</p>
          <p className="text-2xl font-bold">{formatCurrency(totalBalance)}</p>
        </div>

        {/* Account List/Grid */}
        <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-2' : 'space-y-2'}>
          {accounts.map((account) => {
            // Fallback for visual icon mapping if custom logic specific to widget is needed
            // But ideally we use account.visuals.icon if we can map it back to lucide component
            // For now, mapping via Type again for safety if visuals not fully populated mock-wise
            // Or use the one from accountColors/accountIcons map
            const Icon = accountIcons[account.type] || Landmark;
            // Support both old color string or new visuals.color
            const colorStyle = account.visuals?.color ? { color: account.visuals.color, backgroundColor: `${account.visuals.color}10` } : undefined;
            const colorClass = !colorStyle ? (accountColors[account.type] || 'bg-gray-500/10 text-gray-500') : '';
            
            const isNegative = account.balance < 0;

            return (
              <div
                key={account.id}
                className={`p-3 rounded-lg border border-border/50 hover:border-border transition-colors ${
                  viewMode === 'grid' ? '' : 'flex items-center justify-between'
                }`}
              >
                <div className={`flex items-center gap-3 ${viewMode === 'grid' ? 'mb-2' : ''}`}>
                  <div 
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}
                    style={colorStyle}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-sm">{account.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{account.type.replace('_', ' ').toLowerCase()}</p>
                  </div>
                </div>
                <div className={`flex items-center gap-2 ${viewMode === 'grid' ? 'justify-between' : ''}`}>
                  <span
                    className={`font-semibold ${
                      isNegative
                        ? 'text-red-600 dark:text-red-400'
                        : 'text-green-600 dark:text-green-400'
                    }`}
                  >
                    {formatCurrency(account.balance)}
                  </span>
                  {/* Sync button logic can remain or be updated to use isAutoSync */}
                  {onSync && (
                    <button
                      onClick={() => onSync(account.id)}
                      className="p-1.5 rounded hover:bg-secondary/80 transition-colors"
                      title="Quick Sync"
                    >
                      <RefreshCw className="h-4 w-4 text-muted-foreground" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </WidgetWrapper>
  );
}

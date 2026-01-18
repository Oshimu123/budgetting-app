import React, { useState } from 'react';
import { AccountProvider } from '@/types/account';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface ProviderSelectionProps {
  selectedProvider: AccountProvider | null;
  onSelect: (provider: AccountProvider) => void;
  onSkip: () => void;
}

// Mock Data
const MOCK_PROVIDERS: AccountProvider[] = [
  { id: 'kbc', name: 'KBC' },
  { id: 'belfius', name: 'Belfius' },
  { id: 'ing', name: 'ING Belgium' },
  { id: 'bnp', name: 'BNP Paribas Fortis' },
  { id: 'argentia', name: 'Argenta' },
  { id: 'revolut', name: 'Revolut' },
  { id: 'paypal', name: 'PayPal' },
  { id: 'wise', name: 'Wise' },
  { id: 'n26', name: 'N26' },
  { id: 'binance', name: 'Binance' },
  { id: 'coinbase', name: 'Coinbase' },
  { id: 'keytrade', name: 'Keytrade Bank' },
  { id: 'deutsche_bank', name: 'Deutsche Bank' },
  { id: 'axa', name: 'AXA Bank' },
  { id: 'crelan', name: 'Crelan' },
];

export const ProviderSelection: React.FC<ProviderSelectionProps> = ({ selectedProvider, onSelect, onSkip }) => {
  const [search, setSearch] = useState('');

  const filteredProviders = MOCK_PROVIDERS.filter(provider => 
    provider.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Search bank or service..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 max-h-[400px] overflow-y-auto p-1">
        {filteredProviders.map((provider) => (
          <div
            key={provider.id}
            className={cn(
              "flex items-center space-x-3 p-3 rounded-md border cursor-pointer hover:bg-accent transition-colors",
              selectedProvider?.id === provider.id ? "border-primary bg-primary/5" : "bg-card"
            )}
            onClick={() => onSelect(provider)}
          >
            <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center text-xs font-bold text-muted-foreground">
              {provider.name.substring(0, 2).toUpperCase()}
            </div>
            <span className="font-medium text-sm">{provider.name}</span>
          </div>
        ))}
      </div>

      {filteredProviders.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No providers found. <Button variant="link" onClick={() => onSelect({ id: 'custom', name: search })}>Use "{search}"</Button>
        </div>
      )}

      <div className="flex justify-center pt-4">
        <Button variant="ghost" onClick={onSkip}>
          Skip / Enter Manually
        </Button>
      </div>
    </div>
  );
};

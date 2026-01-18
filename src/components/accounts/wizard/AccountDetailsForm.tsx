import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';
import { AccountType } from '@/types/account';

interface AccountDetailsFormProps {
  accountType: AccountType | null;
}

export const AccountDetailsForm: React.FC<AccountDetailsFormProps> = ({ accountType }) => {
  const { register, formState: { errors } } = useFormContext();
  const [showAccountNumber, setShowAccountNumber] = useState(false);

  const isGiftCard = accountType === AccountType.GIFT_CARD;
  const isLoan = accountType === AccountType.LOAN;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Account Name</Label>
        <Input 
          id="name" 
          placeholder="e.g. Main Checking, Savings Goal" 
          {...register('name', { required: 'Account name is required' })}
        />
        {errors.name && <p className="text-sm text-destructive text-red-500">{errors.name.message as string}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="balance">Starting Balance</Label>
          <div className="relative">
            {isLoan && <span className="absolute left-3 top-2.5 text-muted-foreground">-</span>}
            <Input 
              id="balance" 
              type="number"
              step="0.01"
              placeholder="0.00"
              className={isLoan ? "pl-6" : ""}
              {...register('balance', { 
                required: 'Balance is required',
                valueAsNumber: true 
              })}
            />
          </div>
          {isLoan && <p className="text-xs text-muted-foreground">Loan balances are tracked as negative numbers.</p>}
          {errors.balance && <p className="text-sm text-destructive text-red-500">{errors.balance.message as string}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="currency">Currency</Label>
          <select 
            id="currency"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50"
            {...register('currency')}
          >
            <option value="EUR">EUR (€)</option>
            <option value="USD">USD ($)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
            <option value="CHF">CHF (Fr)</option>
          </select>
        </div>
      </div>

      {!isGiftCard && (
        <div className="space-y-2">
          <Label htmlFor="accountNumber">
            {accountType === AccountType.CREDIT_CARD ? 'Card Number (Last 4)' : 'Account Number / IBAN'}
          </Label>
          <div className="relative">
            <Input 
              id="accountNumber" 
              type={showAccountNumber ? 'text' : 'password'}
              placeholder={accountType === AccountType.CREDIT_CARD ? '**** **** **** 1234' : 'BE00 0000 0000 0000'}
              {...register('accountNumber')}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
              onClick={() => setShowAccountNumber(!showAccountNumber)}
            >
              {showAccountNumber ? <EyeOff size={16} /> : <Eye size={16} />}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground flex items-center gap-1">
            <span className="inline-block w-2 h-2 bg-green-500 rounded-full"></span>
            Stored securely with AES encryption
          </p>
        </div>
      )}

      {isGiftCard && (
         <div className="space-y-2">
         <Label htmlFor="accountNumber">Card Code</Label>
         <Input 
           id="accountNumber" 
           type="text"
           placeholder="XXXX-XXXX-XXXX"
           {...register('accountNumber')}
         />
       </div>
      )}
    </div>
  );
};

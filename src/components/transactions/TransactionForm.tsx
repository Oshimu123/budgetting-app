'use client';

import * as React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Calendar, Upload, ChevronDown, ChevronUp, Plus, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { insertTransactionSchema, InsertTransactionInput } from '@/lib/validations/transaction';
import { TransactionType, RecurringFrequency } from '@/types/transaction';
import { useTransactionSubmit } from '@/hooks/useTransactionSubmit';
import { ReceiptUploader } from './ReceiptUploader';
import { ReceiptProcessingResult } from '@/hooks/useReceiptProcessor';
import { Account } from '@/types/account';

interface Category {
  id: string;
  name: string;
  icon?: string;
}

interface TransactionFormProps {
  accounts: Account[];
  categories: Category[];
  onSuccess?: () => void;
  onCancel?: () => void;
}

const typeColors = {
  [TransactionType.EXPENSE]: {
    bg: 'bg-red-500/10',
    border: 'border-red-500',
    text: 'text-red-600',
    button: 'bg-red-500 hover:bg-red-600',
  },
  [TransactionType.INCOME]: {
    bg: 'bg-green-500/10',
    border: 'border-green-500',
    text: 'text-green-600',
    button: 'bg-green-500 hover:bg-green-600',
  },
  [TransactionType.TRANSFER]: {
    bg: 'bg-blue-500/10',
    border: 'border-blue-500',
    text: 'text-blue-600',
    button: 'bg-blue-500 hover:bg-blue-600',
  },
};

const currencies = ['EUR', 'USD', 'GBP', 'CHF', 'CAD', 'AUD'];

export function TransactionForm({ accounts, categories, onSuccess, onCancel }: TransactionFormProps) {
  const [showAdvanced, setShowAdvanced] = React.useState(false);
  const [showScanner, setShowScanner] = React.useState(false);
  const [receiptFile, setReceiptFile] = React.useState<File | null>(null);
  const [tagInput, setTagInput] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const { submit, isLoading, error } = useTransactionSubmit();

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useForm<InsertTransactionInput>({
    resolver: zodResolver(insertTransactionSchema) as any,
    defaultValues: {
      type: TransactionType.EXPENSE,
      currency: 'EUR',
      date: new Date(),
      isRecurring: false,
      recurringInterval: 1,
      tags: [],
    },
  });

  const transactionType = watch('type');
  const isRecurring = watch('isRecurring');
  const tags = watch('tags') || [];
  const colors = typeColors[transactionType];

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      setReceiptFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setReceiptFile(file);
    }
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setValue('tags', [...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setValue('tags', tags.filter(tag => tag !== tagToRemove));
  };

  const onSubmit = async (data: InsertTransactionInput) => {
    await submit(data, receiptFile || undefined);
    onSuccess?.();
  };

  const handleReceiptProcessed = (result: ReceiptProcessingResult) => {
    if (result.merchant) setValue('merchant', result.merchant);
    if (result.amount) setValue('amount', result.amount);
    if (result.date) setValue('date', new Date(result.date));
    
    // Suggest category if we have a match
    if (result.category_suggestion) {
       // Validate that the suggested category exists in our list
       const categoryExists = categories.some(c => c.id === result.category_suggestion);
       if (categoryExists) {
         setValue('categoryId', result.category_suggestion);
       }
    }
    
    // Auto-expand advanced section if we have raw text or other details that might need checking
    setShowAdvanced(true);
    setShowScanner(false); // Hide scanner after success
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* AI Receipt Scanner */}
      <div className="mb-2">
        {!showScanner ? (
           <Button
            type="button" 
            variant="outline" 
            className="w-full gap-2 border-dashed border-primary/40 hover:border-primary hover:bg-primary/5 text-primary"
            onClick={() => setShowScanner(true)}
          >
            <span className="flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-camera"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
              Scan Receipt with AI
            </span>
          </Button>
        ) : (
          <div className="space-y-2">
            <div className="flex justify-between items-center mb-1">
              <Label className="text-primary font-medium flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-sparkles"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                AI Receipt Scanner
              </Label>
              <Button 
                type="button" 
                variant="ghost" 
                size="sm" 
                className="h-6 w-6 p-0" 
                onClick={() => setShowScanner(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ReceiptUploader 
              onProcessed={handleReceiptProcessed}
              onError={(err) => console.error('Receipt processing error:', err)} 
            />
          </div>
        )}
      </div>

      {/* Transaction Type Toggle */}
      <div className="flex justify-center">
        <div className="inline-flex rounded-lg border border-border p-1 bg-muted/50">
          {Object.values(TransactionType).map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setValue('type', type)}
              className={cn(
                'px-4 py-2 text-sm font-medium rounded-md transition-all',
                transactionType === type
                  ? `${typeColors[type].button} text-white`
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Amount Input */}
      <div className={cn('p-4 rounded-lg border-2 transition-colors', colors.border, colors.bg)}>
        <Label htmlFor="amount" className={cn('text-sm font-medium', colors.text)}>
          Amount
        </Label>
        <div className="flex items-center gap-2 mt-2">
          <Controller
            name="currency"
            control={control}
            render={({ field }) => (
              <select
                {...field}
                className="h-12 px-3 py-2 rounded-md border border-input bg-background text-lg font-medium"
              >
                {currencies.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            )}
          />
          <Input
            id="amount"
            type="number"
            step="0.01"
            placeholder="0.00"
            className={cn('h-12 text-2xl font-bold flex-1', colors.text)}
            {...register('amount', { valueAsNumber: true })}
          />
        </div>
        {errors.amount && (
          <p className="text-sm text-destructive mt-1">{errors.amount.message}</p>
        )}
      </div>

      {/* Date Picker */}
      <div>
        <Label htmlFor="date">Date</Label>
        <div className="relative mt-1.5">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Controller
            name="date"
            control={control}
            render={({ field }) => (
              <Input
                id="date"
                type="date"
                className="pl-10"
                value={field.value ? field.value.toISOString().split('T')[0] : ''}
                onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : null)}
              />
            )}
          />
        </div>
        {errors.date && (
          <p className="text-sm text-destructive mt-1">{errors.date.message}</p>
        )}
      </div>

      {/* Account Selection */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="accountId">
            {transactionType === TransactionType.TRANSFER ? 'From Account' : 'Account'}
          </Label>
          <select
            id="accountId"
            className="w-full h-10 mt-1.5 px-3 py-2 rounded-md border border-input bg-background"
            {...register('accountId')}
          >
            <option value="">Select account</option>
            {accounts.map((acc) => (
              <option key={acc.id} value={acc.id}>{acc.name}</option>
            ))}
          </select>
          {errors.accountId && (
            <p className="text-sm text-destructive mt-1">{errors.accountId.message}</p>
          )}
        </div>

        {transactionType === TransactionType.TRANSFER && (
          <div>
            <Label htmlFor="destinationAccountId">To Account</Label>
            <select
              id="destinationAccountId"
              className="w-full h-10 mt-1.5 px-3 py-2 rounded-md border border-input bg-background"
              {...register('destinationAccountId')}
            >
              <option value="">Select destination</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>{acc.name}</option>
              ))}
            </select>
            {errors.destinationAccountId && (
              <p className="text-sm text-destructive mt-1">{errors.destinationAccountId.message}</p>
            )}
          </div>
        )}
      </div>

      {/* Category (not for transfers) */}
      {transactionType !== TransactionType.TRANSFER && (
        <div>
          <Label htmlFor="categoryId">Category</Label>
          <select
            id="categoryId"
            className="w-full h-10 mt-1.5 px-3 py-2 rounded-md border border-input bg-background"
            {...register('categoryId')}
          >
            <option value="">Select category</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.icon} {cat.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p className="text-sm text-destructive mt-1">{errors.categoryId.message}</p>
          )}
        </div>
      )}

      {/* Merchant & Description */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="merchant">Merchant</Label>
          <Input
            id="merchant"
            placeholder="e.g., Amazon"
            className="mt-1.5"
            {...register('merchant')}
          />
        </div>
        <div>
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            placeholder="Optional description"
            className="mt-1.5"
            {...register('description')}
          />
        </div>
      </div>

      {/* Tags */}
      <div>
        <Label>Tags</Label>
        <div className="flex flex-wrap gap-2 mt-1.5 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full bg-primary/10 text-primary"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="hover:text-destructive"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            placeholder="Add a tag"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
          />
          <Button type="button" variant="outline" size="icon" onClick={addTag}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Advanced Section */}
      <div className="border rounded-lg">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between p-4 text-left"
        >
          <span className="font-medium">Advanced Options</span>
          {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showAdvanced && (
          <div className="px-4 pb-4 space-y-4 border-t pt-4">
            {/* Receipt Upload */}
            <div>
              <Label>Receipt</Label>
              <div
                onDrop={handleFileDrop}
                onDragOver={(e) => e.preventDefault()}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  'mt-1.5 p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors text-center',
                  receiptFile ? 'border-green-500 bg-green-500/10' : 'border-muted-foreground/25 hover:border-primary'
                )}
              >
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                {receiptFile ? (
                  <p className="text-sm text-green-600">{receiptFile.name}</p>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Drag & drop a receipt image or click to select
                  </p>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileSelect}
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <Label htmlFor="notes">Notes</Label>
              <textarea
                id="notes"
                rows={3}
                placeholder="Additional notes..."
                className="w-full mt-1.5 px-3 py-2 rounded-md border border-input bg-background resize-none"
                {...register('notes')}
              />
            </div>

            {/* Recurring Toggle */}
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="isRecurring">Make this recurring?</Label>
                <p className="text-xs text-muted-foreground">
                  Automatically repeat this transaction
                </p>
              </div>
              <Controller
                name="isRecurring"
                control={control}
                render={({ field }) => (
                  <Switch
                    id="isRecurring"
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                )}
              />
            </div>

            {/* Recurring Options */}
            {isRecurring && (
              <div className="grid gap-4 sm:grid-cols-3 pl-4 border-l-2 border-primary/50">
                <div>
                  <Label htmlFor="recurringFrequency">Frequency</Label>
                  <select
                    id="recurringFrequency"
                    className="w-full h-10 mt-1.5 px-3 py-2 rounded-md border border-input bg-background"
                    {...register('recurringFrequency')}
                  >
                    <option value="">Select frequency</option>
                    {Object.values(RecurringFrequency).map((freq) => (
                      <option key={freq} value={freq}>
                        {freq.charAt(0) + freq.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                  {errors.recurringFrequency && (
                    <p className="text-sm text-destructive mt-1">{errors.recurringFrequency.message}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="recurringInterval">Every</Label>
                  <Input
                    id="recurringInterval"
                    type="number"
                    min="1"
                    placeholder="1"
                    className="mt-1.5"
                    {...register('recurringInterval', { valueAsNumber: true })}
                  />
                </div>
                <div>
                  <Label htmlFor="recurringEndDate">End Date (Optional)</Label>
                  <Controller
                    name="recurringEndDate"
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="recurringEndDate"
                        type="date"
                        className="mt-1.5"
                        value={field.value ? field.value.toISOString().split('T')[0] : ''}
                        onChange={(e) => field.onChange(e.target.value ? new Date(e.target.value) : undefined)}
                      />
                    )}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      {/* Submit Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className={cn('flex-1', colors.button, 'text-white')}
          disabled={isLoading}
        >
          {isLoading ? 'Saving...' : 'Save Transaction'}
        </Button>
      </div>
    </form>
  );
}

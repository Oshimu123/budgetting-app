'use client';

import { useState } from 'react';
import { createClient } from '@/utils/supabase/client';
import { TransactionType, RecurringFrequency } from '@/types/transaction';
import { InsertTransactionInput } from '@/lib/validations/transaction';

interface UseTransactionSubmitResult {
  submit: (data: InsertTransactionInput, receiptFile?: File) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  success: boolean;
}

export function useTransactionSubmit(): UseTransactionSubmitResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const supabase = createClient();

  const uploadReceipt = async (file: File, userId: string): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { data, error: uploadError } = await supabase.storage
      .from('receipts')
      .upload(fileName, file);

    if (uploadError) {
      console.error('Receipt upload error:', uploadError);
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('receipts')
      .getPublicUrl(data.path);

    return urlData.publicUrl;
  };

  const calculateNextOccurrence = (startDate: Date, frequency: RecurringFrequency): Date => {
    const next = new Date(startDate);
    switch (frequency) {
      case RecurringFrequency.DAILY:
        next.setDate(next.getDate() + 1);
        break;
      case RecurringFrequency.WEEKLY:
        next.setDate(next.getDate() + 7);
        break;
      case RecurringFrequency.MONTHLY:
        next.setMonth(next.getMonth() + 1);
        break;
      case RecurringFrequency.YEARLY:
        next.setFullYear(next.getFullYear() + 1);
        break;
    }
    return next;
  };

  const submit = async (data: InsertTransactionInput, receiptFile?: File): Promise<void> => {
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Get current user
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        throw new Error('User not authenticated');
      }

      // Upload receipt if provided
      let receiptUrl: string | null = null;
      if (receiptFile) {
        receiptUrl = await uploadReceipt(receiptFile, user.id);
      }

      // Prepare transaction data
      const transactionData = {
        user_id: user.id,
        account_id: data.accountId,
        destination_account_id: data.type === TransactionType.TRANSFER ? data.destinationAccountId : null,
        transaction_type: data.type,
        amount: data.amount,
        currency: data.currency,
        category_id: data.categoryId || null,
        merchant: data.merchant || null,
        description: data.description || null,
        transaction_date: data.date.toISOString().split('T')[0],
        is_recurring: data.isRecurring,
        recurring_frequency: data.recurringFrequency || null,
        receipt_url: receiptUrl,
        is_verified: false,
        tags: data.tags || null,
        notes: data.notes || null,
      };

      // Insert transaction
      const { data: insertedTransaction, error: insertError } = await supabase
        .from('transactions')
        .insert(transactionData as never)
        .select()
        .single();

      if (insertError) {
        throw new Error(insertError.message);
      }

      // If recurring, create recurring transaction
      if (data.isRecurring && data.recurringFrequency) {
        // Note: we ignore interval and end_date as simpler schema doesn't support them yet
        const recurringData = {
          user_id: user.id,
          account_id: data.accountId,
          transaction_type: data.type,
          amount: data.amount,
          description: data.description,
          category_id: data.categoryId,
          merchant: data.merchant,
          frequency: data.recurringFrequency,
          next_occurrence: calculateNextOccurrence(data.date, data.recurringFrequency).toISOString().split('T')[0],
          is_active: true,
        };

        const { error: recurringError } = await supabase
          .from('recurring_transactions')
          .insert(recurringData as never);

        if (recurringError) {
          console.error('Recurring rule insert error:', recurringError);
          // Don't fail the whole operation, transaction was already created
        }
      }

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return { submit, isLoading, error, success };
}

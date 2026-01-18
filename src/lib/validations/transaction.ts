import { z } from 'zod';
import { TransactionType, RecurringFrequency } from '@/types/transaction';

// Zod schema for transaction form validation
export const insertTransactionSchema = z.object({
  type: z.nativeEnum(TransactionType),
  amount: z
    .number({ message: 'Amount is required and must be a number' })
    .positive({ message: 'Amount must be a positive number' }),
  currency: z.string().default('EUR'),
  date: z.date({ message: 'Date is required' }),
  accountId: z.string().uuid({ message: 'Please select an account' }),
  destinationAccountId: z.string().uuid().optional(),
  categoryId: z.string().uuid().optional(),
  merchant: z.string().max(255).optional(),
  description: z.string().max(500).optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().max(2000).optional(),
  isRecurring: z.boolean().default(false),
  recurringFrequency: z.nativeEnum(RecurringFrequency).optional(),
  recurringInterval: z.number().int().positive().optional(),
  recurringEndDate: z.date().optional(),
}).superRefine((data, ctx) => {
  // Transfer validation: destination_account_id is required and must differ from account_id
  if (data.type === TransactionType.TRANSFER) {
    if (!data.destinationAccountId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Destination account is required for transfers',
        path: ['destinationAccountId'],
      });
    } else if (data.destinationAccountId === data.accountId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Destination account must be different from source account',
        path: ['destinationAccountId'],
      });
    }
  }

  // Category is required for income/expense
  if (
    (data.type === TransactionType.INCOME || data.type === TransactionType.EXPENSE) &&
    !data.categoryId
  ) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Category is required for income and expense transactions',
      path: ['categoryId'],
    });
  }

  // Recurring validation
  if (data.isRecurring && !data.recurringFrequency) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: 'Frequency is required for recurring transactions',
      path: ['recurringFrequency'],
    });
  }
});

export type InsertTransactionInput = z.infer<typeof insertTransactionSchema>;

'use client';

import { Check, CreditCard, Landmark, CircleDollarSign, Calendar } from 'lucide-react';
import { WidgetWrapper } from '@/components/WidgetWrapper';
import type { Bill } from '@/types';

interface UpcomingBillsWidgetProps {
  bills: Bill[];
  isLoading?: boolean;
  onMarkAsPaid?: (bill: Bill) => void;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('nl-NL', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
  }).format(amount);
}

function formatDueDate(date: Date): string {
  const today = new Date();
  const dueDate = new Date(date);
  const diffDays = Math.ceil((dueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays < 0) return 'Overdue';
  return `In ${diffDays} days`;
}

const paymentIcons: Record<Bill['paymentMethod'], typeof CreditCard> = {
  card: CreditCard,
  bank: Landmark,
  paypal: CircleDollarSign,
  other: Calendar,
};

export function UpcomingBillsWidget({ bills, isLoading, onMarkAsPaid }: UpcomingBillsWidgetProps) {
  // Filter for next 7 days and not paid
  const upcomingBills = bills
    .filter((b) => !b.isPaid)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());

  const totalDue = upcomingBills.reduce((sum, b) => sum + b.amount, 0);

  return (
    <WidgetWrapper
      title="Upcoming Bills"
      isLoading={isLoading}
      isEmpty={upcomingBills.length === 0}
      emptyMessage="No bills due in the next 7 days"
    >
      <div className="space-y-3">
        {/* Total Due */}
        <div className="p-3 rounded-lg bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20">
          <p className="text-xs text-muted-foreground mb-1">Total Due (Next 7 Days)</p>
          <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
            {formatCurrency(totalDue)}
          </p>
        </div>

        {/* Bills List */}
        <div className="space-y-2">
          {upcomingBills.map((bill) => {
            const PaymentIcon = paymentIcons[bill.paymentMethod];
            const dueText = formatDueDate(bill.dueDate);
            const isUrgent = dueText === 'Today' || dueText === 'Tomorrow' || dueText === 'Overdue';

            return (
              <div
                key={bill.id}
                className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                  bill.isPaid
                    ? 'bg-green-500/5 border-green-500/20 opacity-60'
                    : isUrgent
                    ? 'bg-orange-500/5 border-orange-500/30'
                    : 'border-border/50 hover:border-border'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                      bill.isPaid
                        ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                        : 'bg-secondary/50'
                    }`}
                  >
                    {bill.isPaid ? <Check className="h-5 w-5" /> : <span className="text-lg">📄</span>}
                  </div>
                  <div>
                    <p className={`font-medium text-sm ${bill.isPaid ? 'line-through' : ''}`}>
                      {bill.name}
                    </p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <PaymentIcon className="h-3 w-3" />
                      <span
                        className={
                          isUrgent && !bill.isPaid ? 'text-orange-600 dark:text-orange-400 font-medium' : ''
                        }
                      >
                        {dueText}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm">{formatCurrency(bill.amount)}</span>
                  {onMarkAsPaid && !bill.isPaid && (
                    <button
                      onClick={() => onMarkAsPaid(bill)}
                      className="p-2 rounded-lg border border-border/50 hover:bg-green-500/10 hover:border-green-500/30 hover:text-green-600 transition-colors"
                      title="Mark as Paid"
                    >
                      <Check className="h-4 w-4" />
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

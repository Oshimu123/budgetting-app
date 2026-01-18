import { useMemo } from 'react';
import Decimal from 'decimal.js';

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billing_frequency: 'monthly' | 'yearly' | 'quarterly' | 'weekly';
  status: 'active' | 'cancelled' | 'trial';
  cancellation_date?: string | Date; // Date string or object
  created_at?: string;
}

export const useSubscriptionMetrics = (subscriptions: Subscription[]) => {
  return useMemo(() => {
    let monthlyBurnRate = new Decimal(0);
    let projectedYearlyCost = new Decimal(0);
    let ghostSavings = new Decimal(0);

    const activeSubs = subscriptions.filter(sub => sub.status === 'active' || sub.status === 'trial');
    const cancelledSubs = subscriptions.filter(sub => sub.status === 'cancelled');

    // 1. Calculate Monthly Burn Rate & Projected Yearly
    activeSubs.forEach(sub => {
      const amount = new Decimal(sub.amount);
      let monthlyCost = new Decimal(0);
      let yearlyCost = new Decimal(0);

      switch (sub.billing_frequency) {
        case 'monthly':
          monthlyCost = amount;
          yearlyCost = amount.times(12);
          break;
        case 'yearly':
          monthlyCost = amount.div(12);
          yearlyCost = amount;
          break;
        case 'quarterly':
          monthlyCost = amount.div(3);
          yearlyCost = amount.times(4);
          break;
        case 'weekly':
          monthlyCost = amount.times(52).div(12);
          yearlyCost = amount.times(52);
          break;
      }

      monthlyBurnRate = monthlyBurnRate.plus(monthlyCost);
      projectedYearlyCost = projectedYearlyCost.plus(yearlyCost);
    });

    // 2. Calculate Cost Per Day
    // Standard conversion: 365.25 days / 12 months = 30.4375 days per month
    const costPerDay = monthlyBurnRate.div(30.44);

    // 3. Calculate Ghost Savings
    // (Months since cancellation) * (Original Amount)
    const now = new Date();
    cancelledSubs.forEach(sub => {
      if (sub.cancellation_date) {
        const cancelDate = new Date(sub.cancellation_date);
        // Calculate months difference
        const diffTime = Math.abs(now.getTime() - cancelDate.getTime());
        const diffMonths = diffTime / (1000 * 60 * 60 * 24 * 30.44); 
        
        // Only count full saved cycles or pro-rated? Logic mostly implies simple "How much would I have paid".
        // Let's do a rough calculation based on frequency
        
        let savedAmount = new Decimal(0);
        const amount = new Decimal(sub.amount);

        // How many billing cycles passed since cancellation?
        // This is a bit complex:
        // If monthly, cycles = months diff.
        // If yearly, cycles = years diff.
        
        // Simplified approach based on "monthly equivalent" for everything to show "saving rate"?
        // Or literal saved payments.
        // "Months since cancellation * Original Amount" implies monthly frequency in the prompt example.
        // Let's be smarter:
        
        if (sub.billing_frequency === 'monthly') {
             savedAmount = amount.times(diffMonths);
        } else if (sub.billing_frequency === 'yearly') {
             const diffYears = diffTime / (1000 * 60 * 60 * 24 * 365.25);
             savedAmount = amount.times(diffYears);
        } else if (sub.billing_frequency === 'weekly') {
             const diffWeeks = diffTime / (1000 * 60 * 60 * 24 * 7);
             savedAmount = amount.times(diffWeeks);
        }
        
        if (savedAmount.gt(0)) {
            ghostSavings = ghostSavings.plus(savedAmount);
        }
      }
    });

    return {
      monthlyBurnRate: monthlyBurnRate.toNumber(),
      projectedYearlyCost: projectedYearlyCost.toNumber(),
      costPerDay: costPerDay.toNumber(),
      ghostSavings: ghostSavings.toNumber()
    };
  }, [subscriptions]);
};

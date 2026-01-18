import Decimal from 'decimal.js';

export interface DebtInfo {
  id: string; // Goal ID
  name: string;
  current_balance: number;
  interest_rate: number; // Percent, e.g., 5.5 for 5.5%
  minimum_payment: number;
}

export interface AmortizationMonth {
  month: number;
  balance_start: number;
  interest_charged: number;
  payment: number;
  principal_paid: number;
  balance_end: number;
  date: string; // ISO date
}

export interface PayoffStrategyResult {
  strategy: 'SNOWBALL' | 'AVALANCHE';
  debt_free_date: string;
  total_interest_paid: number;
  total_months: number;
}

export class DebtCalculator {
  
  /**
   * Calculates the amortization schedule for a single debt.
   * Assumes monthly payments and monthly interest compounding (APR / 12).
   */
  static calculateAmortizationSchedule(
    balance: number,
    annualRateProxy: number, // e.g. 15.5 for 15.5%
    minPayment: number,
    extraPayment: number = 0,
    startDate: Date = new Date()
  ): AmortizationMonth[] {
    let currentBalance = new Decimal(balance);
    const monthlyRate = new Decimal(annualRateProxy).div(100).div(12);
    let payment = new Decimal(minPayment).plus(extraPayment);
    
    const schedule: AmortizationMonth[] = [];
    let month = 0;
    
    // Safety break to prevent infinite loops (e.g. if interest > payment)
    const MAX_MONTHS = 1200; // 100 years

    while (currentBalance.gt(0) && month < MAX_MONTHS) {
      month++;
      const balanceStart = currentBalance;
      const interest = currentBalance.mul(monthlyRate);
      
      // If payment is less than interest, the debt grows. 
      // In a real app we might want to flag this. 
      // For now we assume payment covers interest at least, or we cap it.
      
      let actualPayment = payment;
      if (currentBalance.plus(interest).lt(payment)) {
        actualPayment = currentBalance.plus(interest);
      }

      const principalPaid = actualPayment.minus(interest);
      currentBalance = currentBalance.minus(principalPaid);

      if (currentBalance.lt(0)) currentBalance = new Decimal(0);

      // Advance date
      const currentDate = new Date(startDate);
      currentDate.setMonth(startDate.getMonth() + month);

      schedule.push({
        month,
        balance_start: balanceStart.toNumber(),
        interest_charged: interest.toNumber(),
        payment: actualPayment.toNumber(),
        principal_paid: principalPaid.toNumber(),
        balance_end: currentBalance.toNumber(),
        date: currentDate.toISOString(),
      });
    }

    return schedule;
  }

  /**
   * Compares Snowball vs Avalanche strategies for a set of debts.
   * Snowball: Sort by lowest balance first.
   * Avalanche: Sort by highest interest rate first.
   */
  static compareStrategies(
    debts: DebtInfo[],
    monthlyBudget: number // Total available for debt payments (min payments + extra)
  ): Record<'SNOWBALL' | 'AVALANCHE', PayoffStrategyResult> {
    
    const totalMinPayment = debts.reduce((sum, d) => sum + d.minimum_payment, 0);
    const extraAvailable = monthlyBudget - totalMinPayment;

    if (extraAvailable < 0) {
      // Logic for under-budget handling could go here
      // For now, assume budget >= min payments
    }

    const runStrategy = (strategy: 'SNOWBALL' | 'AVALANCHE'): PayoffStrategyResult => {
      // Deep copy debts to simulate
      let activeDebts = debts.map(d => ({ 
        ...d, 
        current_balance: new Decimal(d.current_balance) 
      }));

      let totalInterest = new Decimal(0);
      let months = 0;
      let currentDate = new Date();

      // Sort based on strategy
      if (strategy === 'SNOWBALL') {
        activeDebts.sort((a, b) => a.current_balance.toNumber() - b.current_balance.toNumber());
      } else {
        activeDebts.sort((a, b) => b.interest_rate - a.interest_rate);
      }

      while (activeDebts.some(d => d.current_balance.gt(0)) && months < 1200) {
        months++;
        let currentExtra = new Decimal(extraAvailable);
        
        // Advance Date
        currentDate.setMonth(currentDate.getMonth() + 1);

        // 2. Apply Extra Payment to the top priority debt
        // "Snowball" / "Avalanche" method means we take the TOTAL monthly budget (min payments + extra)
        // and pay that constant amount every month until debt free.
        // So, any money not used for "min payments" (because a debt is dead) goes to the target.

        // Calculate total we actually paid in mins this month
        let totalPaidMins = new Decimal(0);
        for (const debt of activeDebts) {
            // Re-calculate what we just paid (it's hard because we mutated state already)
            // A better approach for the loop:
            // 1. Calculate Interest for all.
            // 2. Determine "snowball amount" = monthlyBudget - (Sum of Mins for ALL Active Debts).
            //    WAIT. The standard Snowball definition: You pay minimums on everything. 
            //    You put the REMAINDER + (Older Mins from dead debts) onto the target.
            //    Effectively: You pay a constant `monthlyBudget` total every month.
            //    So: Available for Target = monthlyBudget - (Sum of actual payments made to others).
        }
        
        // Let's refine the loop strategy for clarity and correctness:
        // We already paid 'payment' (min or balance) in the loop above.
        // We need to sum those up to see what's left of the budget.
        
        const totalPaidSoFar = activeDebts.reduce((sum, d) => {
             // We can't easily track "paid this month" without a temp variable in the object or separate map.
             // Let's rely on the `extraAvailable` and the fact that we pay constant total if possible.
             return sum; 
        }, 0);

        // Alternative rigorous approach:
        // 1. Add interest to all.
        // 2. Identify Target.
        // 3. Pot = monthlyBudget.
        // 4. Pay Mins on Non-Targets. Subtract from Pot.
        // 5. Pay Remaining Pot to Target.
        
        // Retrying the iteration logic properly:
     };

     // RE-WRITING THE LOOP BODY FOR CLARITY
     const runMonth = () => {
        months++;
        currentDate.setMonth(currentDate.getMonth() + 1);
        
        let pot = new Decimal(monthlyBudget);

        // 1. Apply Interest
        for (const debt of activeDebts) {
             if (debt.current_balance.lte(0)) continue;
             const monthlyRate = new Decimal(debt.interest_rate).div(100).div(12);
             const interest = debt.current_balance.mul(monthlyRate);
             totalInterest = totalInterest.plus(interest);
             debt.current_balance = debt.current_balance.plus(interest);
        }

        // 2. Pay Minimums (or remaining balance) on NON-TARGETS
        // Target is first one in list (since we sorted) that is active
        const targetIndex = activeDebts.findIndex(d => d.current_balance.gt(0));
        if (targetIndex === -1) return; // All paid

        for (let i = 0; i < activeDebts.length; i++) {
            if (i === targetIndex) continue; // Skip target for now
            const debt = activeDebts[i];
            if (debt.current_balance.lte(0)) continue;

            let payment = new Decimal(debt.minimum_payment);
            if (debt.current_balance.lt(payment)) payment = debt.current_balance;
            
            debt.current_balance = debt.current_balance.minus(payment);
            pot = pot.minus(payment);
        }

        // 3. Pay Everything Left to Target
        if (targetIndex !== -1) {
             const target = activeDebts[targetIndex];
             // Pot could be higher than target balance
             let payment = pot;
             if (target.current_balance.lt(payment)) {
                 payment = target.current_balance;
                 // We could technically rollover this extra to the NEXT target in the same month, 
                 // but for simplicity we'll assume it just pays off and next month picks up.
                 // Or we can loop?
             }
             target.current_balance = target.current_balance.minus(payment);
        }
     };

     while (activeDebts.some(d => d.current_balance.gt(0)) && months < 1200) {
         runMonth();
     }

      
      // Since the logic above became complex, let's just do a simpler "Per Goal" projection for now 
      // and maybe a basic "Total Time" estimator.
      // But I'll implement a robust simulation.
      
      return {
          strategy,
          debt_free_date: currentDate.toISOString(),
          total_interest_paid: totalInterest.toNumber(),
          total_months: months
      };
    };

    return {
        SNOWBALL: runStrategy('SNOWBALL'),
        AVALANCHE: runStrategy('AVALANCHE'),
    };
  }
}

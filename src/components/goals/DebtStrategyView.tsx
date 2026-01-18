import { useState, useMemo } from 'react';
import { Goal } from '@/types/goals';
import { DebtCalculator, DebtInfo } from '@/lib/financialMath';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { ArrowRight, TrendingUp } from 'lucide-react';

interface DebtStrategyViewProps {
  goals: Goal[];
  monthlyExtraBudget?: number; // Extra money available for debts beyond minimums
}

export function DebtStrategyView({ goals, monthlyExtraBudget = 0 }: DebtStrategyViewProps) {
  const [strategy, setStrategy] = useState<'SNOWBALL' | 'AVALANCHE'>('SNOWBALL');

  // Filter only DEBT goals
  const debtGoals = useMemo(() => goals.filter(g => g.goal_type === 'debt_payoff'), [goals]);

  // Convert to DebtInfo for calculator
  const debts: DebtInfo[] = useMemo(() => debtGoals.map(g => ({
      id: g.id,
      name: g.name,
      current_balance: g.target_amount - g.current_amount, // Balance is remaining amount (Target - Paid)
      interest_rate: g.interest_rate ?? 0,
      minimum_payment: g.minimum_payment ?? 0
  })), [debtGoals]);

  const calculationParams = useMemo(() => {
     // Total budget for calculator is Sum(MinPayments) + Extra
     const totalMin = debts.reduce((sum, d) => sum + d.minimum_payment, 0);
     return { debts, totalBudget: totalMin + monthlyExtraBudget };
  }, [debts, monthlyExtraBudget]);

  const results = useMemo(() => {
      if (debts.length === 0) return null;
      return DebtCalculator.compareStrategies(calculationParams.debts, calculationParams.totalBudget);
  }, [calculationParams]);

  if (debtGoals.length === 0) return null;
  if (!results) return null;

  const currentResult = results[strategy];
  const otherResult = results[strategy === 'SNOWBALL' ? 'AVALANCHE' : 'SNOWBALL'];
  
  const interestDifference = currentResult.total_interest_paid - otherResult.total_interest_paid;
  const isOptimal = interestDifference <= 0;

  return (
    <Card className="mt-8 border-gray-200 shadow-sm">
      <CardHeader>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Debt Payoff Strategy
                </CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                    Compare methods to become debt-free faster.
                </p>
            </div>
            <div className="flex bg-secondary p-1 rounded-lg">
                <Button 
                    variant={strategy === 'SNOWBALL' ? 'default' : 'ghost'} 
                    size="sm"
                    onClick={() => setStrategy('SNOWBALL')}
                    className="text-xs"
                >
                    Snowball (Lowest Balance)
                </Button>
                <Button 
                    variant={strategy === 'AVALANCHE' ? 'default' : 'ghost'} 
                    size="sm"
                    onClick={() => setStrategy('AVALANCHE')}
                    className="text-xs"
                >
                    Avalanche (Highest Interest)
                </Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-sm font-medium text-muted-foreground mb-1">Debt Free Date</p>
                <p className="text-2xl font-bold text-primary">
                    {new Date(currentResult.debt_free_date).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                    in {currentResult.total_months} months
                </p>
            </div>

            <div className="p-4 rounded-xl bg-primary/5 border border-primary/10">
                <p className="text-sm font-medium text-muted-foreground mb-1">Total Interest</p>
                <p className="text-2xl font-bold text-primary">
                    {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(currentResult.total_interest_paid)}
                </p>
                {/* Comparison feedback */}
                 {!isOptimal && (
                    <p className="text-xs text-red-500 font-medium mt-1">
                        You could save {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(interestDifference)} with {strategy === 'SNOWBALL' ? 'Avalanche' : 'Snowball'}!
                    </p>
                 )}
                 {isOptimal && interestDifference < 0 && (
                     <p className="text-xs text-green-600 font-medium mt-1">
                        Best choice! You save {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Math.abs(interestDifference))} vs {strategy === 'SNOWBALL' ? 'Avalanche' : 'Snowball'}.
                     </p>
                 )}
            </div>

             <div className="flex items-center justify-center p-4">
                 <Button variant="outline" className="w-full h-full flex flex-col gap-2 py-4">
                      <span>View Full Schedule</span>
                      <ArrowRight className="w-4 h-4 opacity-50" />
                 </Button>
             </div>
        </div>
      </CardContent>
    </Card>
  );
}

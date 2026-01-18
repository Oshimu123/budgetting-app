'use client';

import { useGoals } from '@/hooks/useGoals';
import { SavingsGoalCard } from '@/components/goals/SavingsGoalCard';
import { SinkingFundCard } from '@/components/goals/SinkingFundCard';
import { DebtPayoffCard } from '@/components/goals/DebtPayoffCard';
import { DebtStrategyView } from '@/components/goals/DebtStrategyView';
import { GoalCelebration, fireMilestoneConfetti } from '@/components/goals/GoalCelebration';
import { Button } from '@/components/ui/button';
import { Plus, Wallet, TrendingDown, PiggyBank } from 'lucide-react';
import { useState } from 'react';

export default function GoalsDashboard() {
  const { goals, loading } = useGoals();
  const [celebrate, setCelebrate] = useState(false);

  if (loading) {
    return <div className="p-8 text-center">Loading goals...</div>;
  }

  const savingsGoals = goals.filter(g => g.goal_type === 'savings');
  const sinkingFunds = goals.filter(g => g.goal_type === 'sinking_fund');
  const debtGoals = goals.filter(g => g.goal_type === 'debt_payoff');

  const totalSaved = savingsGoals.concat(sinkingFunds).reduce((sum, g) => sum + g.current_amount, 0);
  const totalDebt = debtGoals.reduce((sum, g) => sum + (g.target_amount - g.current_amount), 0); // Remaining debt

  return (
    <div className="container mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Goals & Savings</h1>
          <p className="text-muted-foreground">Track your progress and crush your debts.</p>
        </div>
        <div className="flex gap-2">
            <Button onClick={() => fireMilestoneConfetti()} variant="outline">
                Test Celebration
            </Button>
            <Button className="gap-2">
                <Plus className="w-4 h-4" /> New Goal
            </Button>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/10">
            <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-green-500/20 rounded-full text-green-600">
                    <PiggyBank className="w-5 h-5" />
                </div>
                <span className="font-medium text-green-700 dark:text-green-400">Total Saved</span>
            </div>
            <p className="text-3xl font-bold">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalSaved)}
            </p>
        </div>

        <div className="p-6 rounded-2xl bg-gradient-to-br from-red-500/10 to-red-500/5 border border-red-500/10">
            <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-red-500/20 rounded-full text-red-600">
                    <TrendingDown className="w-5 h-5" />
                </div>
                <span className="font-medium text-red-700 dark:text-red-400">Total Debt</span>
            </div>
            <p className="text-3xl font-bold">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(totalDebt)}
            </p>
        </div>

        <div className="p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/10">
            <div className="flex items-center gap-3 mb-2">
                 <div className="p-2 bg-blue-500/20 rounded-full text-blue-600">
                    <Wallet className="w-5 h-5" />
                </div>
                <span className="font-medium text-blue-700 dark:text-blue-400">Active Goals</span>
            </div>
            <p className="text-3xl font-bold">{goals.length}</p>
        </div>
      </div>

      {/* Goals Grid */}
      <div className="space-y-8">
        {savingsGoals.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <PiggyBank className="w-5 h-5" /> Savings
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {savingsGoals.map(goal => (
                        <SavingsGoalCard key={goal.id} goal={goal} />
                    ))}
                </div>
            </section>
        )}

        {sinkingFunds.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold mb-4">Sinking Funds</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {sinkingFunds.map(goal => (
                        <SinkingFundCard key={goal.id} goal={goal} />
                    ))}
                </div>
            </section>
        )}

        {debtGoals.length > 0 && (
            <section>
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <TrendingDown className="w-5 h-5 text-red-500" /> Debt Payoff
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {debtGoals.map(goal => (
                        <DebtPayoffCard key={goal.id} goal={goal} />
                    ))}
                </div>
                
                {/* Strategy View */}
                <DebtStrategyView goals={debtGoals} monthlyExtraBudget={500} /> 
                {/* Hardcoded extra budget for demo, ideally user input */}
            </section>
        )}
        
        {goals.length === 0 && (
            <div className="text-center py-20 bg-secondary/30 rounded-3xl border-2 border-dashed">
                <p className="text-muted-foreground mb-4">You haven't set any goals yet.</p>
                <Button>Create your first goal</Button>
            </div>
        )}
      </div>
      
      {/* Invisible Celebration Component */}
      <GoalCelebration trigger={celebrate} onComplete={() => setCelebrate(false)} />
    </div>
  );
}

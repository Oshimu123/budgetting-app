import { Goal } from '@/types/goals';
import { GoalCard } from './GoalCard';
import { TrendingDown } from 'lucide-react';

interface DebtPayoffCardProps {
  goal: Goal;
  onClick?: () => void;
}

export function DebtPayoffCard({ goal, onClick }: DebtPayoffCardProps) {
  // Determine if it's paid off
  const isPaidOff = goal.current_amount >= goal.target_amount;

  return (
    <GoalCard
      goal={goal}
      icon={TrendingDown}
      colorClass="bg-red-500" // Red for debt usually, or maybe orange?
      onClick={onClick}
    >
      <div className="flex flex-col space-y-2 mt-2">
        <div className="flex justify-between text-sm">
           <span className="text-muted-foreground">APR:</span>
           <span className="font-medium">{goal.interest_rate ?? 0}%</span>
        </div>
        <div className="flex justify-between text-sm">
           <span className="text-muted-foreground">Min Payment:</span>
           <span className="font-medium">
             {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(goal.minimum_payment ?? 0)}
           </span>
        </div>
        {isPaidOff && (
            <div className="mt-2 text-center text-sm font-bold text-green-500">
                DEBT PAID OFF!
            </div>
        )}
      </div>
    </GoalCard>
  );
}

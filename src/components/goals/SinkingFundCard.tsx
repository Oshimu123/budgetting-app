import { Goal } from '@/types/goals';
import { GoalCard } from './GoalCard';
import { CalendarClock } from 'lucide-react';
import { differenceInMonths, parseISO, isValid } from 'date-fns';

interface SinkingFundCardProps {
  goal: Goal;
  onClick?: () => void;
}

export function SinkingFundCard({ goal, onClick }: SinkingFundCardProps) {
  const calculateMonthlyRequired = () => {
    if (!goal.target_date) return 0;
    
    // Safety check for date validity
    const targetDate = parseISO(goal.target_date);
    if (!isValid(targetDate)) return 0;

    const today = new Date();
    const monthsRemaining = differenceInMonths(targetDate, today);
    
    // If target passed or this month, full remaining amount
    if (monthsRemaining <= 0) return Math.max(0, goal.target_amount - goal.current_amount);

    const remainingAmount = Math.max(0, goal.target_amount - goal.current_amount);
    return remainingAmount / monthsRemaining;
  };

  const monthlyRequired = calculateMonthlyRequired();

  return (
    <GoalCard
      goal={goal}
      icon={CalendarClock}
      colorClass="bg-blue-500"
      onClick={onClick}
    >
      <div className="flex flex-col space-y-1 mt-2">
        <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Target Date:</span>
            <span className="font-medium">
                {goal.target_date ? new Date(goal.target_date).toLocaleDateString() : 'N/A'}
            </span>
        </div>
        <div className="flex justify-between text-sm items-center">
            <span className="text-muted-foreground">Monthly Need:</span>
            <span className="font-bold text-primary">
                {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(monthlyRequired)}
            </span>
        </div>
      </div>
    </GoalCard>
  );
}

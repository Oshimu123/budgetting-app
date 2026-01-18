import { Goal } from '@/types/goals';
import { GoalCard } from './GoalCard';
import { PiggyBank } from 'lucide-react';

interface SavingsGoalCardProps {
  goal: Goal;
  onClick?: () => void;
}

export function SavingsGoalCard({ goal, onClick }: SavingsGoalCardProps) {
  return (
    <GoalCard
      goal={goal}
      icon={PiggyBank}
      colorClass="bg-green-500" // Custom color for savings
      onClick={onClick}
    >
      <div className="text-center text-sm text-muted-foreground">
        Saving for the future
      </div>
    </GoalCard>
  );
}

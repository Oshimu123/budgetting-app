import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'; // Assuming these exist usually
import { cn } from '@/lib/utils';
import { Goal } from '@/types/goals';
import { LucideIcon } from 'lucide-react';

// Simplified Card components if not present, but assuming standard shadcn-like structure
// I will write inline styles/classes assuming Tailwind

interface GoalCardProps {
  goal: Goal;
  icon: LucideIcon;
  colorClass?: string; // e.g. "bg-blue-500"
  children?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function GoalCard({ goal, icon: Icon, colorClass = "bg-primary", children, onClick, className }: GoalCardProps) {
  const progress = Math.min(100, Math.max(0, (goal.current_amount / goal.target_amount) * 100));

  return (
    <motion.div
      layoutId={`goal-card-${goal.id}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className={cn("cursor-pointer", className)}
    >
      <Card className="overflow-hidden border-none shadow-lg bg-card/50 backdrop-blur-md">
        <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
          <CardTitle className="text-lg font-bold">{goal.name}</CardTitle>
          <div className={cn("p-2 rounded-full bg-opacity-20", colorClass.replace('bg-', 'bg-opacity-20 ' + 'bg-'))}>
             <Icon className={cn("w-5 h-5", colorClass.replace('bg-', 'text-'))} />
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between mb-2 text-sm font-medium">
            <span className="text-muted-foreground">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(goal.current_amount)}
            </span>
            <span className="text-muted-foreground">
              {new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(goal.target_amount)}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="relative h-4 w-full overflow-hidden rounded-full bg-secondary">
            <motion.div
              className={cn("h-full rounded-full transition-all", colorClass)}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </div>
          <div className="mt-1 text-xs text-right text-muted-foreground">
            {progress.toFixed(1)}%
          </div>

          {children && <div className="mt-4">{children}</div>}
        </CardContent>
      </Card>
    </motion.div>
  );
}

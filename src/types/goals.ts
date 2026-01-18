export type GoalType = 'savings' | 'sinking_fund' | 'debt_payoff';
export type ContributionFrequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Goal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date: string | null; // ISO Date string
  goal_type: GoalType;
  
  // Debt Specifics
  interest_rate?: number; // Annual Percentage Rate (APR)
  minimum_payment?: number;
  start_balance?: number;
  
  // Automation
  auto_contribute_amount?: number;
  auto_contribute_frequency?: ContributionFrequency;
  next_auto_contribution_date?: string | null;
  
  // Round Up
  round_up_enabled?: boolean;
  round_up_multiplier?: number;

  created_at: string;
  updated_at: string;
}

export interface GoalContribution {
  id: string;
  goal_id: string;
  amount: number;
  date: string;
  transaction_id?: string;
  note?: string;
  created_at: string;
}

export interface CreateGoalInput extends Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'current_amount'> {
  current_amount?: number;
}

export interface UpdateGoalInput extends Partial<CreateGoalInput> {}

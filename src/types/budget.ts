export type BudgetPeriod = 'weekly' | 'monthly' | 'yearly';

export interface Budget {
  id: string;
  user_id: string;
  category_id: string;
  amount: number;
  period: BudgetPeriod;
  rollover_enabled: boolean;
  current_rollover_amount?: number;
  alert_threshold: number;
  notify_email?: boolean;
  notify_push?: boolean;
  notify_in_app?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface BudgetStatus {
  budget_id: string;
  category_id: string;
  category_name: string;
  category_color: string;
  period: BudgetPeriod;
  total_budget: number;
  spent: number;
  remaining: number;
  percentage: number;
  rollover_amount: number;
}

export interface CreateBudgetInput {
  category_id: string;
  amount: number;
  period: BudgetPeriod;
  rollover_enabled: boolean;
  alert_threshold: number;
  notify_email?: boolean;
  notify_push?: boolean;
  notify_in_app?: boolean;
}

export interface UpdateBudgetInput extends Partial<CreateBudgetInput> {
  id: string;
}

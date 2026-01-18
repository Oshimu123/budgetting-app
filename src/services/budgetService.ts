import { createClient } from '@/utils/supabase/client';
import { Budget, BudgetStatus, CreateBudgetInput, UpdateBudgetInput } from '../types/budget';

export const budgetService = {
  async getBudgets() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('budgets')
      .select(`
        *,
        categories (
          name,
          color,
          icon_key
        )
      `)
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async getBudgetStatus(startDate: Date, endDate: Date) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .rpc('get_budget_status', {
        p_user_id: user.id,
        p_start_date: startDate.toISOString(),
        p_end_date: endDate.toISOString()
      });

    if (error) throw error;
    return data as BudgetStatus[];
  },

  async createBudget(budget: CreateBudgetInput) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('budgets')
      .insert({ ...budget, user_id: user.id })
      .select()
      .single();

    if (error) throw error;
    return data as Budget;
  },

  async updateBudget(budget: UpdateBudgetInput) {
    const supabase = createClient();
    const { id, ...updates } = budget;
    const { data, error } = await supabase
      .from('budgets')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Budget;
  },

  async deleteBudget(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};

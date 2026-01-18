import { createClient } from '@/utils/supabase/client';
import { CreateGoalInput, Goal, GoalContribution, UpdateGoalInput } from '@/types/goals';

export const GoalService = {
  async getGoals() {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data as Goal[];
  },

  async getGoal(id: string) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('goals')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async createGoal(goal: CreateGoalInput) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('goals')
      .insert(goal as any) // Cast to any to bypass strict type checking if DB schema lags
      .select()
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async updateGoal(id: string, updates: UpdateGoalInput) {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('goals')
      .update(updates as any)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as Goal;
  },

  async deleteGoal(id: string) {
    const supabase = createClient();
    const { error } = await supabase
      .from('goals')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async addContribution(contribution: Omit<GoalContribution, 'id' | 'created_at'>) {
    const supabase = createClient();

    // 1. Insert Contribution
    // Using cast to any for table name because 'goal_contributions' might be missing from generated types
    const { data: newContribution, error: insertError } = await (supabase
      .from('goal_contributions' as any)
      .insert(contribution)
      .select()
      .single());

    if (insertError) throw insertError;

    // 2. Update Goal Amount (Optimistic or Confirmed)
    
    const { data: goal } = await supabase
        .from('goals')
        .select('current_amount')
        .eq('id', contribution.goal_id)
        .single();
    
    if (goal) {
        const newAmount = (goal.current_amount || 0) + contribution.amount;
        await supabase
            .from('goals')
            .update({ current_amount: newAmount })
            .eq('id', contribution.goal_id);
    }
    
    return newContribution as unknown as GoalContribution;
  },

  async getContributions(goalId: string) {
    const supabase = createClient();
    const { data, error } = await (supabase
      .from('goal_contributions' as any)
      .select('*')
      .eq('goal_id', goalId)
      .order('date', { ascending: false }));

    if (error) throw error;
    return data as unknown as GoalContribution[];
  },
};

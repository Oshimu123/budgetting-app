import { useState, useEffect } from 'react';
import { Goal, CreateGoalInput, UpdateGoalInput, GoalContribution } from '@/types/goals';
import { GoalService } from '@/services/goalService';

export function useGoals() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchGoals = async () => {
    try {
      setLoading(true);
      const data = await GoalService.getGoals();
      setGoals(data);
    } catch (err) {
      setError(err as Error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGoals();
  }, []);

  const createGoal = async (input: CreateGoalInput) => {
    const newGoal = await GoalService.createGoal(input);
    setGoals((prev) => [newGoal, ...prev]);
    return newGoal;
  };

  const updateGoal = async (id: string, updates: UpdateGoalInput) => {
    const updated = await GoalService.updateGoal(id, updates);
    setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    return updated;
  };

  const deleteGoal = async (id: string) => {
    await GoalService.deleteGoal(id);
    setGoals((prev) => prev.filter((g) => g.id !== id));
  };

  return { goals, loading, error, refresh: fetchGoals, createGoal, updateGoal, deleteGoal };
}

export function useGoalDetails(goalId: string) {
  const [goal, setGoal] = useState<Goal | null>(null);
  const [contributions, setContributions] = useState<GoalContribution[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [g, c] = await Promise.all([
        GoalService.getGoal(goalId),
        GoalService.getContributions(goalId)
      ]);
      setGoal(g);
      setContributions(c);
    } catch (error) {
        console.error("Failed to fetch goal details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (goalId) fetchData();
  }, [goalId]);

  const addContribution = async (amount: number, note?: string, date = new Date().toISOString()) => {
      if (!goal) return;
      const newContribution = await GoalService.addContribution({
          goal_id: goal.id,
          amount,
          date,
          note
      });
      setContributions(prev => [newContribution, ...prev]);
      // Optimistically update goal amount
      setGoal(prev => prev ? { ...prev, current_amount: prev.current_amount + amount } : null);
  };

  return { goal, contributions, loading, addContribution };
}

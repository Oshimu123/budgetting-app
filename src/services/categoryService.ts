import { createClient } from '@/utils/supabase/client';
import { Category, CategoryDBRow, CreateCategoryInput, UpdateCategoryInput } from '../types/category';

const supabase = createClient();

// Helper to map DB row to Frontend type
function mapCategory(row: CategoryDBRow): Category {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    type: row.type.toUpperCase() as 'INCOME' | 'EXPENSE',
    icon_key: row.icon || 'HelpCircle', // fallback
    color: row.color || '#64748B',
    parent_id: row.parent_id,
    monthly_budget_limit: row.budget_limit || 0,
    created_at: row.created_at,
    children: [] // populated by tree builder if needed
  };
}

export const categoryService = {
  /**
   * Fetch all categories for the current user.
   */
  async getCategories(): Promise<Category[]> {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');
      
    if (error) throw error;
    // Map DB fields to Frontend fields
    return (data as unknown as CategoryDBRow[]).map(mapCategory);
  },

  /**
   * Create a new category.
   */
  async createCategory(input: CreateCategoryInput): Promise<Category> {
    const user = (await supabase.auth.getUser()).data.user;
    if (!user) throw new Error("User not authenticated");

    const dbPayload = {
      user_id: user.id,
      name: input.name,
      type: input.type,
      icon: input.icon_key,
      color: input.color,
      parent_id: input.parent_id,
      budget_limit: input.monthly_budget_limit
    };

    const { data, error } = await supabase
      .from('categories')
      .insert(dbPayload)
      .select()
      .single();

    if (error) throw error;
    return mapCategory(data as unknown as CategoryDBRow);
  },

  /**
   * Update an existing category.
   */
  async updateCategory(id: string, updates: UpdateCategoryInput): Promise<Category> {
    const dbUpdates: any = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.type !== undefined) dbUpdates.type = updates.type;
    if (updates.icon_key !== undefined) dbUpdates.icon = updates.icon_key;
    if (updates.color !== undefined) dbUpdates.color = updates.color;
    if (updates.parent_id !== undefined) dbUpdates.parent_id = updates.parent_id;
    if (updates.monthly_budget_limit !== undefined) dbUpdates.budget_limit = updates.monthly_budget_limit;

    const { data, error } = await supabase
      .from('categories')
      .update(dbUpdates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return mapCategory(data as unknown as CategoryDBRow);
  },

  /**
   * Delete a category.
   */
  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id);

    if (error) throw error;
  }
};

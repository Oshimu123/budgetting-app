export type CategoryType = 'INCOME' | 'EXPENSE';

export interface Category {
  id: string;
  user_id: string;
  name: string;
  type: CategoryType;
  icon_key: string;
  color: string;
  parent_id: string | null;
  monthly_budget_limit: number;
  created_at?: string;
  children?: Category[]; // For hierarchical view
}

// Helper interface for DB row
export interface CategoryDBRow {
  id: string;
  user_id: string;
  name: string;
  type: 'income' | 'expense' | 'INCOME' | 'EXPENSE'; // Handle potential DB messiness
  icon: string | null;  // DB uses 'icon'
  color: string | null;
  parent_id: string | null;
  budget_limit: number | null; // DB uses 'budget_limit'
  created_at?: string;
}

export interface CreateCategoryInput {
  name: string;
  type: CategoryType;
  icon_key: string;
  color: string;
  parent_id?: string | null;
  monthly_budget_limit?: number;
}

export interface UpdateCategoryInput {
  name?: string;
  type?: CategoryType;
  icon_key?: string;
  color?: string;
  parent_id?: string | null;
  monthly_budget_limit?: number;
}

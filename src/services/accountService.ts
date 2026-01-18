import { createClient } from '@/utils/supabase/client';
import { AccountType, UpdateFrequency, AccountVisuals, AccountProvider } from '@/types/account';

export interface CreateAccountDTO {
  type: AccountType;
  name: string;
  balance: number;
  currency: string;
  accountNumber?: string;
  isAutoSync: boolean;
  updateFrequency: UpdateFrequency;
  visuals: AccountVisuals;
  provider?: AccountProvider;
}

export const accountService = {
  async createAccount(data: CreateAccountDTO) {
    const supabase = createClient();
    
    // Get current user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      throw new Error('User not authenticated');
    }

    const { data: account, error } = await supabase
      .from('accounts')
      .insert({
        user_id: user.id,
        account_type: data.type.toLowerCase(),
        account_name: data.name,
        balance: data.balance,
        currency: data.currency,
        account_number: data.accountNumber, // Mapped to new column
        sync_enabled: data.isAutoSync,
        update_frequency: data.updateFrequency, // Mapped to new column
        visuals: data.visuals, // Mapped to new column
        provider: data.provider?.name, // Storing provider name for now
        is_active: true,
      } as any)
      .select()
      .single();

    if (error) {
      console.error('Error creating account:', error);
      throw error;
    }

    return account;
  }
};

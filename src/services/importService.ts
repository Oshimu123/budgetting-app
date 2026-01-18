import { createClient } from '@/utils/supabase/client';
import { ImportConfig, ImportItem } from '@/types/import';

export const importService = {
  async createBatch(config: ImportConfig, items: any[]) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const userId = user?.id;
    
    // 1. Create Batch
    const { data: batch, error: batchError } = await (supabase as any)
      .from('import_batches')
      .insert({
        source: config.source,
        filename: config.filename,
        status: 'PROCESSING'
      })
      .select()
      .single();

    if (batchError) throw batchError;

    // 2. Prepare Items
    const validItems = items.map(item => ({
      batch_id: batch.id,
      raw_data: item,
      // Map fields if mapping provided, otherwise assume keys match or are empty
      transaction_date: config.fieldMapping ? item[config.fieldMapping.date] : null,
      amount: config.fieldMapping ? parseFloat(item[config.fieldMapping.amount]?.replace(/[^0-9.-]+/g, '')) : null,
      merchant_name: config.fieldMapping ? item[config.fieldMapping.merchant] : null,
      description: config.fieldMapping ? item[config.fieldMapping.description] : null,
      // category_id: mapped from category name? (future improvement)
      status: 'PENDING',
      user_id: userId
    }));

    // 3. Insert Items
    const { error: itemsError } = await (supabase as any)
      .from('import_items')
      .insert(validItems);

    if (itemsError) throw itemsError;

    // 4. Run Duplicate Detection (RPC)
    await supabase.rpc('detect_duplicates' as any, { target_batch_id: batch.id });

    // 5. Update Batch Status
    await (supabase as any)
      .from('import_batches')
      .update({ status: 'REVIEW_NEEDED' })
      .eq('id', batch.id);

    return batch.id;
  },

  async getBatchItems(batchId: string) {
    const supabase = createClient();
    const { data, error } = await (supabase as any)
      .from('import_items')
      .select('*')
      .eq('batch_id', batchId)
      .order('id', { ascending: true });

    if (error) throw error;
    return data as ImportItem[];
  },

  async updateItem(itemId: string, updates: Partial<ImportItem>) {
    const supabase = createClient();
    const { error } = await (supabase as any)
      .from('import_items')
      .update(updates)
      .eq('id', itemId);

    if (error) throw error;
  },

  async deleteItem(itemId: string) {
    const supabase = createClient();
    const { error } = await (supabase as any)
      .from('import_items')
      .delete()
      .eq('id', itemId);

    if (error) throw error;
  },

  async approveItems(itemIds: string[]) {
    const supabase = createClient();
    
    // 1. Fetch items to approve
    const { data: items, error: fetchError } = await (supabase as any)
      .from('import_items')
      .select('*')
      .in('id', itemIds);

    if (fetchError) throw fetchError;
    if (!items || items.length === 0) return;

    // 2. Prepare Transactions
    const transactions = items.map((item: any) => ({
      transaction_date: item.transaction_date,
      amount: item.amount,
      merchant_name: item.merchant_name,
      description: item.description,
      category_id: item.category_id,
      user_id: item.user_id,
      transaction_type: 'expense' as const,
    }));

    // 3. Insert Transactions
    const { error: txError } = await supabase
      .from('transactions')
      .insert(transactions);

    if (txError) throw txError;

    // 4. Update Import Items Status
    const { error: updateError } = await (supabase as any)
      .from('import_items')
      .update({ status: 'APPROVED' })
      .in('id', itemIds);

    if (updateError) throw updateError;
    
    // 5. Learn Aliases (Optional / Future)
    // If merchant name was changed from raw_data, save alias
  },

  async processReceipt(file: File) {
    // Mock OCR processing - in production this would call Supabase Edge Function
    console.log("Processing receipt:", file.name);
    
    // Simulate delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Return mock data
    return {
      date: new Date().toISOString().split('T')[0],
      amount: (Math.random() * 100).toFixed(2),
      merchant: "Starbucks",
      description: "Coffee"
    };
  }
};

import { useState, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { toast } from 'sonner';

export function useBulkActions() {
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createClient();

  const bulkUpdateCategory = useCallback(async (ids: string[], categoryId: string) => {
    if (!ids.length) return;
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('transactions')
        .update({ category_id: categoryId })
        .in('id', ids);

      if (error) throw error;
      toast.success(`${ids.length} transactions updated`);
      return true;
    } catch (error) {
      console.error('Bulk update category error:', error);
      toast.error('Failed to update transactions');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  const bulkAddTags = useCallback(async (ids: string[], tags: string[]) => {
    if (!ids.length || !tags.length) return;
    setIsLoading(true);

    try {
      const { error } = await supabase.rpc('append_tags_to_transactions' as any, {
        transaction_ids: ids,
        new_tags: tags,
      });

      if (error) throw error;
      toast.success(`${ids.length} transactions tagged`);
      return true;
    } catch (error) {
      console.error('Bulk add tags error:', error);
      toast.error('Failed to add tags');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  const bulkVerify = useCallback(async (ids: string[]) => {
    if (!ids.length) return;
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('transactions')
        .update({ is_verified: true })
        .in('id', ids);

      if (error) throw error;
      toast.success(`${ids.length} transactions verified`);
      return true;
    } catch (error) {
      console.error('Bulk verify error:', error);
      toast.error('Failed to verify transactions');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  const bulkDelete = useCallback(async (ids: string[]) => {
    if (!ids.length) return;
    setIsLoading(true);

    try {
      const { error } = await supabase
        .from('transactions')
        .delete()
        .in('id', ids);

      if (error) throw error;
      toast.success(`${ids.length} transactions deleted`);
      return true;
    } catch (error) {
      console.error('Bulk delete error:', error);
      toast.error('Failed to delete transactions');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [supabase]);

  return {
    bulkUpdateCategory,
    bulkAddTags,
    bulkVerify,
    bulkDelete,
    isLoading,
  };
}

import { useState, useEffect } from 'react';
import { createClient } from '@/utils/supabase/client';
import { SavedFilter, FilterConfig } from '@/services/filterService';

export function useSavedFilters() {
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchSavedFilters = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('saved_filters' as any)
        .select('*')
        .order('name');
        
      if (error) throw error;
      setSavedFilters(data as unknown as SavedFilter[]);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSavedFilters();
  }, []);

  const saveFilter = async (name: string, criteria: FilterConfig) => {
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('saved_filters' as any)
        .insert({
          user_id: user.user.id,
          name,
          criteria
        })
        .select()
        .single();

      if (error) throw error;
      setSavedFilters(prev => [...prev, data as unknown as SavedFilter]);
      return data;
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  const deleteFilter = async (id: string) => {
    try {
      const { error } = await supabase
        .from('saved_filters' as any)
        .delete()
        .eq('id', id);

      if (error) throw error;
      setSavedFilters(prev => prev.filter(f => f.id !== id));
    } catch (err: any) {
      setError(err.message);
      throw err;
    }
  };

  return {
    savedFilters,
    loading,
    error,
    saveFilter,
    deleteFilter,
    refreshSavedFilters: fetchSavedFilters
  };
}

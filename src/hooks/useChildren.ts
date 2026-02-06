import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Child, ChildInput } from '../types';

export const useChildren = (schoolYear?: string) => {
  const [children, setChildren] = useState<Child[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChildren = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      let query = supabase
        .from('children')
        .select('*');

      if (schoolYear) {
        query = query.eq('school_year', schoolYear);
      }

      const { data, error: fetchError } = await query.order('first_name', { ascending: true });

      if (fetchError) throw fetchError;
      setChildren(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch children');
    } finally {
      setLoading(false);
    }
  }, [schoolYear]);

  useEffect(() => {
    fetchChildren();
  }, [fetchChildren]);

  const createChild = async (input: ChildInput): Promise<Child | null> => {
    try {
      const { data, error: createError } = await supabase
        .from('children')
        .insert([input])
        .select()
        .single();

      if (createError) throw createError;
      await fetchChildren();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create child');
      return null;
    }
  };

  const updateChild = async (id: string, input: Partial<ChildInput>): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('children')
        .update(input)
        .eq('id', id);

      if (updateError) throw updateError;
      await fetchChildren();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update child');
      return false;
    }
  };

  const deleteChild = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('children')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await fetchChildren();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete child');
      return false;
    }
  };

  return {
    children,
    loading,
    error,
    refetch: fetchChildren,
    createChild,
    updateChild,
    deleteChild,
  };
};

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Parent, ParentInput } from '../types';

export const useParents = (childId: string) => {
  const [parents, setParents] = useState<Parent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchParents = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('parents')
        .select('*')
        .eq('child_id', childId);

      if (fetchError) throw fetchError;
      setParents(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch parents');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    if (childId) {
      fetchParents();
    }
  }, [childId, fetchParents]);

  const createParent = async (input: ParentInput): Promise<Parent | null> => {
    try {
      const { data, error: createError } = await supabase
        .from('parents')
        .insert([input])
        .select()
        .single();

      if (createError) throw createError;
      await fetchParents();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create parent');
      return null;
    }
  };

  const updateParent = async (id: string, input: Partial<ParentInput>): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('parents')
        .update(input)
        .eq('id', id);

      if (updateError) throw updateError;
      await fetchParents();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update parent');
      return false;
    }
  };

  const deleteParent = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('parents')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await fetchParents();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete parent');
      return false;
    }
  };

  return {
    parents,
    loading,
    error,
    refetch: fetchParents,
    createParent,
    updateParent,
    deleteParent,
  };
};

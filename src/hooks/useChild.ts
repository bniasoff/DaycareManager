import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Child } from '../types';

export const useChild = (childId: string) => {
  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChild = useCallback(async () => {
    if (!childId) return;

    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('children')
        .select('*')
        .eq('id', childId)
        .single();

      if (fetchError) throw fetchError;
      setChild(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch child');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    fetchChild();
  }, [fetchChild]);

  return {
    child,
    loading,
    error,
    refetch: fetchChild,
  };
};

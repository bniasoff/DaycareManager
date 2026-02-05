import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Payment, PaymentInput } from '../types';

export const usePayments = (childId: string) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('payments')
        .select('*')
        .eq('child_id', childId)
        .order('payment_date', { ascending: false });

      if (fetchError) throw fetchError;
      setPayments(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    if (childId) {
      fetchPayments();
    }
  }, [childId, fetchPayments]);

  const createPayment = async (input: PaymentInput): Promise<Payment | null> => {
    try {
      console.log('Creating payment with data:', input);
      const { data, error: createError } = await supabase
        .from('payments')
        .insert([input])
        .select()
        .single();

      if (createError) {
        console.error('Supabase error:', createError);
        throw createError;
      }
      await fetchPayments();
      return data;
    } catch (err) {
      console.error('Failed to create payment:', err);
      setError(err instanceof Error ? err.message : 'Failed to create payment');
      return null;
    }
  };

  const updatePayment = async (id: string, input: Partial<PaymentInput>): Promise<boolean> => {
    try {
      console.log('Updating payment with data:', input);
      const { error: updateError } = await supabase
        .from('payments')
        .update(input)
        .eq('id', id);

      if (updateError) {
        console.error('Supabase error:', updateError);
        throw updateError;
      }
      await fetchPayments();
      return true;
    } catch (err) {
      console.error('Failed to update payment:', err);
      setError(err instanceof Error ? err.message : 'Failed to update payment');
      return false;
    }
  };

  const deletePayment = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('payments')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await fetchPayments();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete payment');
      return false;
    }
  };

  return {
    payments,
    loading,
    error,
    refetch: fetchPayments,
    createPayment,
    updatePayment,
    deletePayment,
  };
};

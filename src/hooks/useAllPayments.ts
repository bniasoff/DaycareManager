import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

export interface PaymentWithChild {
  id: string;
  child_id: string;
  amount: number;
  payment_date: string;
  notes: string;
  paid: boolean;
  created_at: string;
  updated_at: string;
  child: {
    id: string;
    first_name: string;
    last_name: string;
    school_year: string;
  };
}

export const useAllPayments = (schoolYear?: string) => {
  const [payments, setPayments] = useState<PaymentWithChild[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('payments')
        .select(`
          *,
          child:children(id, first_name, last_name, school_year)
        `)
        .order('payment_date', { ascending: false });

      if (fetchError) throw fetchError;

      // Filter by school year if provided
      let filteredData = data || [];
      if (schoolYear) {
        filteredData = filteredData.filter(payment => payment.child.school_year === schoolYear);
      }

      setPayments(filteredData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  }, [schoolYear]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  return {
    payments,
    loading,
    error,
    refetch: fetchPayments,
  };
};

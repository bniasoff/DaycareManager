import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Contact, ContactInput } from '../types';

export const useContacts = (childId: string) => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchContacts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('contacts')
        .select('*')
        .eq('child_id', childId);

      if (fetchError) throw fetchError;
      setContacts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch contacts');
    } finally {
      setLoading(false);
    }
  }, [childId]);

  useEffect(() => {
    if (childId) {
      fetchContacts();
    }
  }, [childId, fetchContacts]);

  const createContact = async (input: ContactInput): Promise<Contact | null> => {
    try {
      const { data, error: createError } = await supabase
        .from('contacts')
        .insert([input])
        .select()
        .single();

      if (createError) throw createError;
      await fetchContacts();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create contact');
      return null;
    }
  };

  const updateContact = async (id: string, input: Partial<ContactInput>): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('contacts')
        .update(input)
        .eq('id', id);

      if (updateError) throw updateError;
      await fetchContacts();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update contact');
      return false;
    }
  };

  const deleteContact = async (id: string): Promise<boolean> => {
    try {
      const { error: deleteError } = await supabase
        .from('contacts')
        .delete()
        .eq('id', id);

      if (deleteError) throw deleteError;
      await fetchContacts();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete contact');
      return false;
    }
  };

  return {
    contacts,
    loading,
    error,
    refetch: fetchContacts,
    createContact,
    updateContact,
    deleteContact,
  };
};

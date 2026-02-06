import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const SETTINGS_ID = '00000000-0000-0000-0000-000000000001';

export interface Settings {
  defaultPaymentAmount: number | null;
}

const defaultSettings: Settings = {
  defaultPaymentAmount: null,
};

export const useSettings = () => {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const { data, error: fetchError } = await supabase
        .from('settings')
        .select('default_payment_amount')
        .eq('id', SETTINGS_ID)
        .single();

      console.log('Loading settings from database:', data);

      if (fetchError) {
        // If settings don't exist, create default row
        if (fetchError.code === 'PGRST116') {
          console.log('No settings found, creating default settings');
          const { error: insertError } = await supabase
            .from('settings')
            .insert([{ id: SETTINGS_ID, default_payment_amount: null }]);

          if (insertError) throw insertError;
          setSettings(defaultSettings);
        } else {
          throw fetchError;
        }
      } else if (data) {
        console.log('Loaded settings:', data);
        setSettings({
          defaultPaymentAmount: data.default_payment_amount,
        });
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const updateSettings = async (newSettings: Partial<Settings>): Promise<boolean> => {
    try {
      const updated = { ...settings, ...newSettings };
      console.log('Saving settings to database:', updated);

      const { error: updateError } = await supabase
        .from('settings')
        .update({ default_payment_amount: updated.defaultPaymentAmount })
        .eq('id', SETTINGS_ID);

      if (updateError) throw updateError;

      console.log('Settings saved successfully');

      // Verify the save by reading it back
      const { data: verified } = await supabase
        .from('settings')
        .select('default_payment_amount')
        .eq('id', SETTINGS_ID)
        .single();

      console.log('Verified saved settings:', verified);

      setSettings(updated);
      return true;
    } catch (err) {
      console.error('Failed to save settings:', err);
      setError(err instanceof Error ? err.message : 'Failed to save settings');
      return false;
    }
  };

  const resetSettings = async (): Promise<boolean> => {
    try {
      const { error: updateError } = await supabase
        .from('settings')
        .update({ default_payment_amount: null })
        .eq('id', SETTINGS_ID);

      if (updateError) throw updateError;

      setSettings(defaultSettings);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reset settings');
      return false;
    }
  };

  return {
    settings,
    loading,
    error,
    updateSettings,
    resetSettings,
    refetch: loadSettings,
  };
};

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Settings as SettingsIcon, DollarSign } from 'lucide-react-native';
import { useSettings } from '../hooks/useSettings';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { theme } from '../lib/theme';

export const SettingsScreen: React.FC = () => {
  const { settings, loading, error, updateSettings } = useSettings();
  const [defaultAmount, setDefaultAmount] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings.defaultPaymentAmount !== null) {
      setDefaultAmount(settings.defaultPaymentAmount.toString());
    }
  }, [settings.defaultPaymentAmount]);

  const handleSave = async () => {
    const amount = defaultAmount.trim();

    if (amount === '') {
      // Allow clearing the default amount
      setSaving(true);
      const success = await updateSettings({ defaultPaymentAmount: null });
      setSaving(false);

      if (success) {
        Alert.alert('Success', 'Default payment amount cleared');
      }
      return;
    }

    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid positive number');
      return;
    }

    setSaving(true);
    const success = await updateSettings({ defaultPaymentAmount: parsedAmount });
    setSaving(false);

    if (success) {
      Alert.alert('Success', 'Default payment amount saved successfully');
    } else {
      Alert.alert('Error', 'Failed to save settings');
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <SettingsIcon size={32} stroke={theme.colors.primary} />
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>
          Configure your app preferences
        </Text>
      </View>

      {error && <ErrorMessage message={error} />}

      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <DollarSign size={24} stroke={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Payment Settings</Text>
        </View>

        <Text style={styles.sectionDescription}>
          Set a default payment amount that will pre-fill when adding new payments.
          This can help speed up data entry if you typically receive the same amount.
        </Text>

        <View style={styles.inputContainer}>
          <Input
            label="Default Payment Amount"
            value={defaultAmount}
            onChangeText={setDefaultAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
          <Text style={styles.inputHint}>
            Leave empty to have no default amount
          </Text>
        </View>

        <Button
          title="Save Settings"
          onPress={handleSave}
          variant="primary"
          loading={saving}
          disabled={saving}
        />
      </Card>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          💡 These settings are stored locally on your device and will persist across app sessions.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: theme.spacing.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.heading,
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.xs,
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.colors.mutedText,
    textAlign: 'center',
  },
  section: {
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.heading,
  },
  sectionDescription: {
    fontSize: 14,
    color: theme.colors.mutedText,
    lineHeight: 20,
    marginBottom: theme.spacing.lg,
  },
  inputContainer: {
    marginBottom: theme.spacing.lg,
  },
  inputHint: {
    fontSize: 12,
    color: theme.colors.mutedText,
    marginTop: theme.spacing.xs,
    fontStyle: 'italic',
  },
  infoCard: {
    backgroundColor: `${theme.colors.primary}08`,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.md,
    borderWidth: 1,
    borderColor: `${theme.colors.primary}20`,
  },
  infoText: {
    fontSize: 13,
    color: theme.colors.bodyText,
    lineHeight: 18,
  },
});

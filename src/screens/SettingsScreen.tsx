import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { Settings as SettingsIcon, DollarSign, Calendar } from 'lucide-react-native';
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
  const [birthdate, setBirthdate] = useState('');
  const [calculatedAge, setCalculatedAge] = useState<{ years: number; months: number; days: number } | null>(null);

  const handleBirthdateChange = (text: string) => {
    // Remove all non-numeric characters
    const cleaned = text.replace(/\D/g, '');

    // Format with slashes (no trailing slashes)
    let formatted = '';
    if (cleaned.length === 0) {
      formatted = '';
    } else if (cleaned.length <= 2) {
      formatted = cleaned;
    } else if (cleaned.length <= 4) {
      formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2);
    } else {
      formatted = cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4) + '/' + cleaned.slice(4, 8);
    }

    setBirthdate(formatted);
  };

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

  const calculateAge = () => {
    if (!birthdate.trim()) {
      setCalculatedAge(null);
      return;
    }

    // Parse the date (expecting MM/DD/YYYY format)
    const parts = birthdate.split('/');
    if (parts.length !== 3) {
      setCalculatedAge(null);
      return;
    }

    const month = parseInt(parts[0], 10);
    const day = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);

    if (isNaN(month) || isNaN(day) || isNaN(year) || month < 1 || month > 12 || day < 1 || day > 31) {
      setCalculatedAge(null);
      return;
    }

    const birthDate = new Date(year, month - 1, day);

    // Calculate which September to use (for current school year)
    const currentDate = new Date();
    const currentMonth = currentDate.getMonth(); // 0-11
    const currentYear = currentDate.getFullYear();

    // School year runs Sep-Aug, so:
    // If we're in Jan-Aug, use last year's September (current school year started then)
    // If we're in Sep-Dec, use this year's September (current school year just started)
    const septemberYear = currentMonth < 9 ? currentYear - 1 : currentYear;
    const septemberDate = new Date(septemberYear, 8, 1); // Month 8 = September

    // Calculate years, months, and days
    let years = septemberDate.getFullYear() - birthDate.getFullYear();
    let months = septemberDate.getMonth() - birthDate.getMonth();
    let days = septemberDate.getDate() - birthDate.getDate();

    // Adjust for negative days
    if (days < 0) {
      months--;
      // Get days in the previous month
      const prevMonth = new Date(septemberDate.getFullYear(), septemberDate.getMonth(), 0);
      days += prevMonth.getDate();
    }

    // Adjust for negative months
    if (months < 0) {
      years--;
      months += 12;
    }

    setCalculatedAge({ years, months, days });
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

      <Card style={styles.section}>
        <View style={styles.sectionHeader}>
          <Calendar size={24} stroke={theme.colors.primary} />
          <Text style={styles.sectionTitle}>Age Calculator</Text>
        </View>

        <Text style={styles.sectionDescription}>
          Enter a child's date of birth to see how old they will be in September of the current school year.
        </Text>

        <View style={styles.inputContainer}>
          <Input
            label="Date of Birth"
            value={birthdate}
            onChangeText={handleBirthdateChange}
            placeholder="MM/DD/YYYY"
            keyboardType="numeric"
            maxLength={10}
          />
          <Text style={styles.inputHint}>
            Enter date in MM/DD/YYYY format
          </Text>
        </View>

        <Button
          title="Calculate Age"
          onPress={calculateAge}
          variant="primary"
        />

        {calculatedAge !== null && (
          <View style={styles.resultCard}>
            <Text style={styles.resultLabel}>Age in September:</Text>
            <Text style={styles.resultValue}>
              {calculatedAge.years > 0
                ? `${calculatedAge.years} ${calculatedAge.years === 1 ? 'year' : 'years'}, ${calculatedAge.months} ${calculatedAge.months === 1 ? 'month' : 'months'}, ${calculatedAge.days} ${calculatedAge.days === 1 ? 'day' : 'days'}`
                : `${calculatedAge.months} ${calculatedAge.months === 1 ? 'month' : 'months'}, ${calculatedAge.days} ${calculatedAge.days === 1 ? 'day' : 'days'}`}
            </Text>
          </View>
        )}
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
  resultCard: {
    marginTop: theme.spacing.lg,
    padding: theme.spacing.md,
    backgroundColor: `${theme.colors.success}10`,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.success,
    alignItems: 'center',
  },
  resultLabel: {
    fontSize: 14,
    color: theme.colors.mutedText,
    marginBottom: theme.spacing.xs,
  },
  resultValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.success,
  },
});

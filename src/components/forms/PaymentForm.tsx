import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Payment } from '../../types';
import { useSettings } from '../../hooks/useSettings';
import { theme } from '../../lib/theme';

const paymentSchema = z.object({
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine(
      (val) => {
        const num = parseFloat(val);
        return !isNaN(num) && num > 0;
      },
      { message: 'Amount must be a positive number' }
    ),
  payment_date: z.string().min(1, 'Payment date is required'),
  notes: z.string(),
  paid: z.boolean(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentFormProps {
  onSubmit: (data: { amount: number; payment_date: string; notes: string; paid: boolean }) => Promise<void>;
  onCancel: () => void;
  initialData?: Payment;
  loading?: boolean;
}

export const PaymentForm: React.FC<PaymentFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  loading = false,
}) => {
  const { settings } = useSettings();
  const [isQuickPayment, setIsQuickPayment] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: initialData?.amount.toString() || (settings.defaultPaymentAmount?.toString() ?? ''),
      payment_date: initialData?.payment_date || '',
      notes: initialData?.notes || '',
      paid: initialData?.paid || false,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        amount: initialData.amount.toString(),
        payment_date: initialData.payment_date,
        notes: initialData.notes,
        paid: initialData.paid,
      });
    } else {
      // Reset to default values when no initial data (adding new payment)
      reset({
        amount: settings.defaultPaymentAmount?.toString() ?? '',
        payment_date: '',
        notes: '',
        paid: false,
      });
    }
  }, [initialData, settings.defaultPaymentAmount, reset]);

  const handleQuickPaymentToggle = () => {
    const newValue = !isQuickPayment;
    setIsQuickPayment(newValue);

    if (newValue) {
      // Auto-fill when quick payment is enabled
      if (settings.defaultPaymentAmount) {
        setValue('amount', settings.defaultPaymentAmount.toString());
      }
      setValue('payment_date', format(new Date(), 'yyyy-MM-dd'));
      setValue('paid', true);
    } else {
      // Clear when disabled (unless editing existing payment)
      if (!initialData) {
        setValue('amount', settings.defaultPaymentAmount?.toString() ?? '');
        setValue('payment_date', '');
        setValue('paid', false);
      }
    }
  };

  const handleFormSubmit = async (data: PaymentFormData) => {
    await onSubmit({
      amount: parseFloat(data.amount),
      payment_date: data.payment_date,
      notes: data.notes,
      paid: data.paid,
    });
  };

  return (
    <View style={styles.container}>
      {!initialData && (
        <TouchableOpacity
          style={styles.checkboxContainer}
          onPress={handleQuickPaymentToggle}
          activeOpacity={0.7}
        >
          <View style={[styles.checkbox, isQuickPayment && styles.checkboxChecked]}>
            {isQuickPayment && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <View style={styles.checkboxLabelContainer}>
            <Text style={styles.checkboxLabel}>Quick Monthly Payment</Text>
            <Text style={styles.checkboxSubtext}>
              Auto-fill with default amount, current date, and mark as paid
            </Text>
          </View>
        </TouchableOpacity>
      )}

      <Controller
        control={control}
        name="amount"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Amount"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.amount?.message}
            placeholder="0.00"
            keyboardType="decimal-pad"
          />
        )}
      />

      <Controller
        control={control}
        name="payment_date"
        render={({ field: { onChange, onBlur, value } }) => {
          const formatDateInput = (text: string) => {
            // Remove all non-numeric characters
            const numbers = text.replace(/\D/g, '');

            // Format as MM/DD/YYYY
            let formatted = '';
            if (numbers.length > 0) {
              formatted = numbers.substring(0, 2);
              if (numbers.length >= 3) {
                formatted += '/' + numbers.substring(2, 4);
              }
              if (numbers.length >= 5) {
                formatted += '/' + numbers.substring(4, 8);
              }
            }

            return formatted;
          };

          const convertToISO = (dateStr: string) => {
            // Convert MM/DD/YYYY to YYYY-MM-DD
            const parts = dateStr.split('/');
            if (parts.length === 3 && parts[2].length === 4) {
              return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
            }
            return dateStr;
          };

          const displayValue = value.includes('-')
            ? value.split('-').length === 3
              ? `${value.split('-')[1]}/${value.split('-')[2]}/${value.split('-')[0]}`
              : value
            : value;

          return (
            <Input
              label="Payment Date"
              value={displayValue}
              onChangeText={(text) => {
                const formatted = formatDateInput(text);
                const iso = convertToISO(formatted);
                onChange(iso);
              }}
              onBlur={onBlur}
              error={errors.payment_date?.message}
              placeholder="MM/DD/YYYY"
              keyboardType="numeric"
            />
          );
        }}
      />

      <Controller
        control={control}
        name="notes"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Notes"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.notes?.message}
            placeholder="Enter notes (optional)"
            multiline
          />
        )}
      />

      <Controller
        control={control}
        name="paid"
        render={({ field: { onChange, value } }) => (
          <TouchableOpacity
            style={styles.paidCheckboxContainer}
            onPress={() => onChange(!value)}
            activeOpacity={0.7}
          >
            <View style={[styles.checkbox, value && styles.checkboxChecked]}>
              {value && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={styles.paidLabel}>Mark as Paid</Text>
          </TouchableOpacity>
        )}
      />

      <View style={styles.buttons}>
        <View style={styles.button}>
          <Button
            title="Cancel"
            onPress={onCancel}
            variant="secondary"
            disabled={loading}
          />
        </View>
        <View style={styles.button}>
          <Button
            title="Submit"
            onPress={handleSubmit(handleFormSubmit)}
            variant="primary"
            loading={loading}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    padding: 16,
    backgroundColor: `${theme.colors.primary}08`,
    borderRadius: theme.borderRadius.lg,
    borderWidth: 1,
    borderColor: `${theme.colors.primary}20`,
  },
  checkboxLabelContainer: {
    flex: 1,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: theme.colors.borderLight,
    backgroundColor: theme.colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  checkboxChecked: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  checkboxLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.heading,
    marginBottom: 4,
  },
  checkboxSubtext: {
    fontSize: 13,
    color: theme.colors.mutedText,
    lineHeight: 18,
  },
  paidCheckboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 8,
  },
  paidLabel: {
    fontSize: 16,
    color: theme.colors.bodyText,
    fontWeight: '500',
  },
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
  },
});

import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Child } from '../../types';

const childSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  date_of_birth: z.string().min(1, 'Date of birth is required').refine(
    (date) => {
      const dob = new Date(date);
      const today = new Date();
      return dob < today;
    },
    { message: 'Date of birth must be in the past' }
  ),
  notes: z.string(),
});

type ChildFormData = z.infer<typeof childSchema>;

interface ChildFormProps {
  onSubmit: (data: ChildFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Child;
  loading?: boolean;
}

export const ChildForm: React.FC<ChildFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  loading = false,
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ChildFormData>({
    resolver: zodResolver(childSchema),
    defaultValues: {
      first_name: initialData?.first_name || '',
      last_name: initialData?.last_name || '',
      date_of_birth: initialData?.date_of_birth || '',
      notes: initialData?.notes || '',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        first_name: initialData.first_name,
        last_name: initialData.last_name,
        date_of_birth: initialData.date_of_birth,
        notes: initialData.notes,
      });
    }
  }, [initialData, reset]);

  return (
    <View style={styles.container}>
      <Controller
        control={control}
        name="first_name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="First Name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.first_name?.message}
            placeholder="Enter first name"
          />
        )}
      />

      <Controller
        control={control}
        name="last_name"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Last Name"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.last_name?.message}
            placeholder="Enter last name"
          />
        )}
      />

      <Controller
        control={control}
        name="date_of_birth"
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
              label="Date of Birth"
              value={displayValue}
              onChangeText={(text) => {
                const formatted = formatDateInput(text);
                const iso = convertToISO(formatted);
                onChange(iso);
              }}
              onBlur={onBlur}
              error={errors.date_of_birth?.message}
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
            onPress={handleSubmit(onSubmit)}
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
  buttons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
  },
});

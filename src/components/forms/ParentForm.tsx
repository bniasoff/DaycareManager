import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Parent } from '../../types';

const parentSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  phone: z.string(),
  address: z.string(),
});

type ParentFormData = z.infer<typeof parentSchema>;

interface ParentFormProps {
  parentType: 'mother' | 'father';
  onSubmit: (data: ParentFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Parent;
  loading?: boolean;
  childLastName?: string;
  otherParentAddress?: string;
}

export const ParentForm: React.FC<ParentFormProps> = ({
  parentType,
  onSubmit,
  onCancel,
  initialData,
  loading = false,
  childLastName = '',
  otherParentAddress = '',
}) => {
  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ParentFormData>({
    resolver: zodResolver(parentSchema),
    defaultValues: {
      first_name: initialData?.first_name || '',
      last_name: initialData?.last_name || childLastName,
      phone: initialData?.phone || '',
      address: (initialData?.address && initialData.address.trim() !== '') ? initialData.address : otherParentAddress,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset({
        first_name: initialData.first_name,
        last_name: initialData.last_name,
        phone: initialData.phone,
        address: (initialData.address && initialData.address.trim() !== '') ? initialData.address : otherParentAddress,
      });
    } else {
      reset({
        first_name: '',
        last_name: childLastName,
        phone: '',
        address: otherParentAddress,
      });
    }
  }, [initialData, childLastName, otherParentAddress, reset]);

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
        name="phone"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Phone"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.phone?.message}
            placeholder="Enter phone number (optional)"
            keyboardType="phone-pad"
          />
        )}
      />

      <Controller
        control={control}
        name="address"
        render={({ field: { onChange, onBlur, value } }) => (
          <Input
            label="Address"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.address?.message}
            placeholder="Enter address (optional)"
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

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Contact } from '../../types';
import { theme } from '../../lib/theme';

const relationshipOptions = [
  'Aunt',
  'Uncle',
  'Grandmother',
  'Grandfather',
  'Sibling',
  'Friend',
  'Neighbor',
  'Guardian',
  'Doctor',
  'Teacher',
  'Other',
];

const contactSchema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  relationship: z.string().min(1, 'Relationship is required'),
  phone: z.string(),
  notes: z.string(),
});

type ContactFormData = z.infer<typeof contactSchema>;

interface ContactFormProps {
  onSubmit: (data: ContactFormData) => Promise<void>;
  onCancel: () => void;
  initialData?: Contact;
  loading?: boolean;
}

export const ContactForm: React.FC<ContactFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  loading = false,
}) => {
  const [showCustomRelationship, setShowCustomRelationship] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      first_name: initialData?.first_name || '',
      last_name: initialData?.last_name || '',
      relationship: initialData?.relationship || '',
      phone: initialData?.phone || '',
      notes: initialData?.notes || '',
    },
  });

  const selectedRelationship = watch('relationship');

  useEffect(() => {
    if (initialData) {
      const isCustom = !relationshipOptions.includes(initialData.relationship);
      setShowCustomRelationship(isCustom);
      reset({
        first_name: initialData.first_name,
        last_name: initialData.last_name,
        relationship: initialData.relationship,
        phone: initialData.phone,
        notes: initialData.notes,
      });
    }
  }, [initialData, reset]);

  const handleRelationshipSelect = (relationship: string) => {
    if (relationship === 'Other') {
      setShowCustomRelationship(true);
      setValue('relationship', '');
    } else {
      setShowCustomRelationship(false);
      setValue('relationship', relationship);
    }
  };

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

      <View style={styles.fieldContainer}>
        <Text style={styles.label}>Relationship</Text>
        <View style={styles.relationshipGrid}>
          {relationshipOptions.map((option) => (
            <TouchableOpacity
              key={option}
              style={[
                styles.relationshipOption,
                selectedRelationship === option && styles.relationshipOptionSelected,
                option === 'Other' && showCustomRelationship && styles.relationshipOptionSelected,
              ]}
              onPress={() => handleRelationshipSelect(option)}
            >
              <Text
                style={[
                  styles.relationshipText,
                  (selectedRelationship === option ||
                    (option === 'Other' && showCustomRelationship)) &&
                    styles.relationshipTextSelected,
                ]}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {errors.relationship && (
          <Text style={styles.error}>{errors.relationship.message}</Text>
        )}
      </View>

      {showCustomRelationship && (
        <Controller
          control={control}
          name="relationship"
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Custom Relationship"
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              error={errors.relationship?.message}
              placeholder="Enter custom relationship"
            />
          )}
        />
      )}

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
  fieldContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.headingText,
    marginBottom: 8,
  },
  relationshipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  relationshipOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card,
  },
  relationshipOptionSelected: {
    borderColor: theme.colors.primary,
    backgroundColor: `${theme.colors.primary}15`,
  },
  relationshipText: {
    fontSize: 14,
    color: theme.colors.bodyText,
  },
  relationshipTextSelected: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  error: {
    fontSize: 12,
    color: theme.colors.danger,
    marginTop: 4,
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

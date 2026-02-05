import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AlertTriangle } from 'lucide-react-native';
import { Modal } from './Modal';
import { Button } from './Button';
import { theme } from '../../lib/theme';

interface ConfirmDialogProps {
  visible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  loading?: boolean;
}

export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  visible,
  onClose,
  onConfirm,
  title,
  message,
  loading = false,
}) => {
  return (
    <Modal visible={visible} onClose={onClose} title={title}>
      <View style={styles.container}>
        <View style={styles.iconContainer}>
          <AlertTriangle size={48} stroke={theme.colors.danger} />
        </View>
        <Text style={styles.message}>{message}</Text>
        <View style={styles.buttons}>
          <View style={styles.button}>
            <Button
              title="Cancel"
              onPress={onClose}
              variant="secondary"
              disabled={loading}
            />
          </View>
          <View style={styles.button}>
            <Button
              title="Confirm"
              onPress={onConfirm}
              variant="danger"
              loading={loading}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  iconContainer: {
    marginBottom: 16,
  },
  message: {
    fontSize: 16,
    color: theme.colors.bodyText,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  buttons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
  },
});

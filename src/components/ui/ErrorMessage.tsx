import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { AlertCircle } from 'lucide-react-native';
import { theme } from '../../lib/theme';

interface ErrorMessageProps {
  message: string;
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ message }) => {
  return (
    <View style={styles.container}>
      <AlertCircle size={20} stroke={theme.colors.danger} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: `${theme.colors.danger}15`,
    borderWidth: 1,
    borderColor: theme.colors.danger,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
  },
  text: {
    flex: 1,
    marginLeft: 8,
    fontSize: 14,
    color: theme.colors.danger,
    lineHeight: 20,
  },
});

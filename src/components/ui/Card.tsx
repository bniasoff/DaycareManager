import React from 'react';
import { View, StyleSheet, ViewProps, TouchableOpacity } from 'react-native';
import { theme } from '../../lib/theme';

interface CardProps extends ViewProps {
  pressable?: boolean;
  onPress?: () => void;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  pressable = false,
  onPress,
  children,
  style,
  ...viewProps
}) => {
  // Filter out onBlur and onFocus if they're null to satisfy TouchableOpacity type requirements
  const { onBlur, onFocus, ...safeViewProps } = viewProps;
  const touchableProps = {
    ...safeViewProps,
    ...(onBlur !== null && onBlur !== undefined ? { onBlur } : {}),
    ...(onFocus !== null && onFocus !== undefined ? { onFocus } : {}),
  };

  if (pressable && onPress) {
    return (
      <TouchableOpacity
        style={[styles.card, style]}
        onPress={onPress}
        activeOpacity={0.7}
        {...touchableProps}
      >
        {children}
      </TouchableOpacity>
    );
  }

  return (
    <View style={[styles.card, style]} {...viewProps}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
});

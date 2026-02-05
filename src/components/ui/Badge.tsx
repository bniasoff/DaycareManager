import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { theme, RelationshipType } from '../../lib/theme';

interface BadgeProps {
  relationship: string;
}

export const Badge: React.FC<BadgeProps> = ({ relationship }) => {
  const color =
    theme.relationshipColors[relationship as RelationshipType] ||
    theme.relationshipColors.Other;

  return (
    <View style={[styles.badge, { backgroundColor: `${color}15` }]}>
      <Text style={[styles.text, { color }]}>{relationship}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

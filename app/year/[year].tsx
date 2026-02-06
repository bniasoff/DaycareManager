import React, { useState } from 'react';
import { View, TouchableOpacity, StyleSheet, Text } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Settings, Users, DollarSign, ChevronLeft } from 'lucide-react-native';
import { ChildrenScreen } from '@/screens/ChildrenScreen';
import { PaymentsListScreen } from '@/screens/PaymentsListScreen';
import { useChildren } from '@/hooks/useChildren';
import { theme } from '@/lib/theme';

type TabType = 'kids' | 'payments';

export default function YearScreen() {
  const router = useRouter();
  const { year } = useLocalSearchParams<{ year: string }>();
  const [activeTab, setActiveTab] = useState<TabType>('kids');
  const { children } = useChildren(year);

  if (!year) {
    return null;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: `${year}`,
          headerLeft: () => (
            <TouchableOpacity
              onPress={() => router.push('/years')}
              style={{ marginLeft: 8, padding: 8 }}
            >
              <ChevronLeft size={24} stroke="#FFFFFF" />
            </TouchableOpacity>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/settings')}
              style={{ marginRight: 8, padding: 8 }}
            >
              <Settings size={24} stroke="#FFFFFF" />
            </TouchableOpacity>
          ),
        }}
      />
      <View style={styles.container}>
        <View style={styles.tabBar}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'kids' && styles.activeTab]}
            onPress={() => setActiveTab('kids')}
            activeOpacity={0.7}
          >
            <Users size={20} stroke={activeTab === 'kids' ? theme.colors.primary : theme.colors.mutedText} />
            <Text style={[styles.tabText, activeTab === 'kids' && styles.activeTabText]}>
              Kids ({children.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'payments' && styles.activeTab]}
            onPress={() => setActiveTab('payments')}
            activeOpacity={0.7}
          >
            <DollarSign size={20} stroke={activeTab === 'payments' ? theme.colors.primary : theme.colors.mutedText} />
            <Text style={[styles.tabText, activeTab === 'payments' && styles.activeTabText]}>
              Payments
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.content}>
          {activeTab === 'kids' ? <ChildrenScreen schoolYear={year} /> : <PaymentsListScreen schoolYear={year} />}
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: theme.colors.card,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
    ...theme.shadows.sm,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.mutedText,
  },
  activeTabText: {
    color: theme.colors.primary,
  },
  content: {
    flex: 1,
  },
});

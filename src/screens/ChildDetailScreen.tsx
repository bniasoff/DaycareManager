import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { parseISO, format, differenceInYears, differenceInMonths, differenceInDays, addYears, addMonths } from 'date-fns';
import { supabase } from '../lib/supabase';
import { ParentsTab } from './ParentsTab';
import { ContactsTab } from './ContactsTab';
import { PaymentsTab } from './PaymentsTab';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { Child } from '../types';
import { theme } from '../lib/theme';

interface ChildDetailScreenProps {
  childId: string;
  initialTab?: 'parents' | 'contacts' | 'payments';
}

type TabType = 'parents' | 'contacts' | 'payments';

export const ChildDetailScreen: React.FC<ChildDetailScreenProps> = ({ childId, initialTab = 'payments' }) => {
  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);

  useEffect(() => {
    fetchChild();
  }, [childId]);

  const fetchChild = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data, error: fetchError } = await supabase
        .from('children')
        .select('*')
        .eq('id', childId)
        .single();

      if (fetchError) throw fetchError;
      setChild(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch child');
    } finally {
      setLoading(false);
    }
  };

  const getAge = (dateOfBirth: string) => {
    const dob = parseISO(dateOfBirth);
    const now = new Date();

    const years = differenceInYears(now, dob);
    const months = differenceInMonths(now, addYears(dob, years));
    const days = differenceInDays(now, addMonths(addYears(dob, years), months));

    const parts = [];
    if (years > 0) {
      parts.push(`${years} year${years !== 1 ? 's' : ''}`);
    }
    if (months > 0) {
      parts.push(`${months} month${months !== 1 ? 's' : ''}`);
    }
    if (days > 0) {
      parts.push(`${days} day${days !== 1 ? 's' : ''}`);
    }

    return parts.length > 0 ? parts.join(', ') : '0 days';
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error || !child) {
    return (
      <View style={styles.container}>
        <ErrorMessage message={error || 'Child not found'} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerGradient}>
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.avatarLarge}>
              <Text style={styles.avatarInitial}>
                {child.first_name[0]}{child.last_name[0]}
              </Text>
            </View>
            <View style={styles.headerText}>
              <Text style={styles.name}>
                {child.first_name} {child.last_name}
              </Text>
              <Text style={styles.info}>
                {format(parseISO(child.date_of_birth), 'MMM d, yyyy')}
              </Text>
              <View style={styles.ageBadgeHeader}>
                <Text style={styles.ageBadgeHeaderText}>{getAge(child.date_of_birth)}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'parents' && styles.tabActive]}
            onPress={() => setActiveTab('parents')}
          >
            <Text style={[styles.tabText, activeTab === 'parents' && styles.tabTextActive]}>
              Parents
            </Text>
            {activeTab === 'parents' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'contacts' && styles.tabActive]}
            onPress={() => setActiveTab('contacts')}
          >
            <Text style={[styles.tabText, activeTab === 'contacts' && styles.tabTextActive]}>
              Contacts
            </Text>
            {activeTab === 'contacts' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'payments' && styles.tabActive]}
            onPress={() => setActiveTab('payments')}
          >
            <Text style={[styles.tabText, activeTab === 'payments' && styles.tabTextActive]}>
              Payments
            </Text>
            {activeTab === 'payments' && <View style={styles.tabIndicator} />}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.content}>
        {activeTab === 'parents' && <ParentsTab childId={childId} />}
        {activeTab === 'contacts' && <ContactsTab childId={childId} />}
        {activeTab === 'payments' && <PaymentsTab childId={childId} />}
      </View>
    </View>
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
  headerGradient: {
    backgroundColor: theme.colors.primary,
    ...theme.shadows.lg,
  },
  header: {
    paddingTop: theme.spacing.xl,
    paddingBottom: theme.spacing.xxl,
    paddingHorizontal: theme.spacing.xl,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.lg,
  },
  avatarLarge: {
    width: 72,
    height: 72,
    borderRadius: theme.borderRadius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  avatarInitial: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  headerText: {
    flex: 1,
  },
  name: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  info: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: theme.spacing.sm,
  },
  ageBadgeHeader: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 6,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  ageBadgeHeaderText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  tabsContainer: {
    backgroundColor: theme.colors.card,
    ...theme.shadows.sm,
  },
  tabs: {
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.lg,
    alignItems: 'center',
    position: 'relative',
  },
  tabActive: {
    backgroundColor: 'transparent',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.mutedText,
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: theme.colors.primary,
    fontWeight: '700',
  },
  tabIndicator: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: theme.colors.primary,
    borderTopLeftRadius: 3,
    borderTopRightRadius: 3,
  },
  content: {
    flex: 1,
  },
});

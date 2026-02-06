import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { format, parseISO } from 'date-fns';
import { useAllPayments, PaymentWithChild } from '../hooks/useAllPayments';
import { useChildren } from '../hooks/useChildren';
import { useSettings } from '../hooks/useSettings';
import { Card } from '../components/ui/Card';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { EmptyState } from '../components/ui/EmptyState';
import { theme } from '../lib/theme';
import { DollarSign, Calendar, ChevronDown, ChevronRight } from 'lucide-react-native';

interface PaymentsByMonth {
  [key: string]: {
    payments: PaymentWithChild[];
    total: number;
    paidTotal: number;
    unpaidTotal: number;
    unpaidWithNoRecord: number;
  };
}

interface PaymentsListScreenProps {
  schoolYear: string;
}

export const PaymentsListScreen: React.FC<PaymentsListScreenProps> = ({ schoolYear }) => {
  const { payments, loading, error } = useAllPayments(schoolYear);
  const { children } = useChildren(schoolYear);
  const { settings } = useSettings();
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());

  const toggleMonth = (monthKey: string) => {
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(monthKey)) {
      newExpanded.delete(monthKey);
    } else {
      newExpanded.add(monthKey);
    }
    setExpandedMonths(newExpanded);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (error) {
    return <ErrorMessage message={error} />;
  }

  if (payments.length === 0) {
    return (
      <EmptyState
        icon={DollarSign}
        title="No Payments"
        message="No payment records found"
      />
    );
  }

  // Group payments by month
  const paymentsByMonth: PaymentsByMonth = payments.reduce((acc, payment) => {
    const date = parseISO(payment.payment_date);
    const monthKey = format(date, 'MMMM yyyy');

    if (!acc[monthKey]) {
      acc[monthKey] = {
        payments: [],
        total: 0,
        paidTotal: 0,
        unpaidTotal: 0,
        unpaidWithNoRecord: 0,
      };
    }

    acc[monthKey].payments.push(payment);
    acc[monthKey].total += payment.amount;

    if (payment.paid) {
      acc[monthKey].paidTotal += payment.amount;
    } else {
      acc[monthKey].unpaidTotal += payment.amount;
    }

    return acc;
  }, {} as PaymentsByMonth);

  // Sort months in reverse chronological order (most recent first)
  const monthKeys = Object.keys(paymentsByMonth).sort((a, b) => {
    const dateA = parseISO(paymentsByMonth[a].payments[0].payment_date);
    const dateB = parseISO(paymentsByMonth[b].payments[0].payment_date);
    return dateB.getTime() - dateA.getTime();
  });

  // Add expected amounts for children with no payment records
  const defaultAmount = settings.defaultPaymentAmount || 0;

  monthKeys.forEach((monthKey) => {
    const monthData = paymentsByMonth[monthKey];
    const childrenWithPayments = new Set(monthData.payments.map(p => p.child_id));
    const childrenWithoutPaymentsCount = children.filter(child => !childrenWithPayments.has(child.id)).length;
    monthData.unpaidWithNoRecord = childrenWithoutPaymentsCount * defaultAmount;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      {monthKeys.map((monthKey) => {
        const monthData = paymentsByMonth[monthKey];
        const unpaidPayments = monthData.payments.filter(p => !p.paid);

        // Find children who have no payment record at all for this month
        const childrenWithPayments = new Set(monthData.payments.map(p => p.child_id));
        const childrenWithoutPayments = children.filter(child => !childrenWithPayments.has(child.id));

        const isExpanded = expandedMonths.has(monthKey);

        return (
          <Card key={monthKey} style={styles.monthCard}>
            <View style={styles.monthTitleRow}>
              <Calendar size={20} stroke={theme.colors.primary} />
              <Text style={styles.monthTitle}>{monthKey}</Text>
            </View>
            <View style={styles.monthTotals}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>${monthData.total.toFixed(2)}</Text>
            </View>
            <View style={styles.monthSubtotals}>
              <View style={styles.subtotalRow}>
                <Text style={styles.paidLabel}>Paid:</Text>
                <Text style={styles.paidAmount}>${monthData.paidTotal.toFixed(2)}</Text>
              </View>
              <View style={styles.subtotalRow}>
                <Text style={styles.unpaidLabel}>Unpaid:</Text>
                <Text style={styles.unpaidAmount}>${(monthData.unpaidTotal + monthData.unpaidWithNoRecord).toFixed(2)}</Text>
              </View>
            </View>

            {(unpaidPayments.length > 0 || childrenWithoutPayments.length > 0) && (
              <>
                <TouchableOpacity
                  style={styles.unpaidHeader}
                  onPress={() => toggleMonth(monthKey)}
                  activeOpacity={0.7}
                >
                  <View style={styles.unpaidHeaderContent}>
                    {isExpanded ? (
                      <ChevronDown size={20} stroke={theme.colors.warning} />
                    ) : (
                      <ChevronRight size={20} stroke={theme.colors.warning} />
                    )}
                    <Text style={styles.unpaidHeaderText}>
                      Unpaid ({unpaidPayments.length + childrenWithoutPayments.length})
                    </Text>
                  </View>
                </TouchableOpacity>

                {isExpanded && (
                  <View style={styles.unpaidList}>
                    {unpaidPayments.map((payment) => (
                      <View key={payment.id} style={styles.unpaidItem}>
                        <View style={styles.unpaidItemContent}>
                          <Text style={styles.unpaidChildName}>
                            {payment.child.first_name} {payment.child.last_name}
                          </Text>
                          <Text style={styles.unpaidAmount}>${payment.amount.toFixed(2)}</Text>
                        </View>
                        {payment.notes && (
                          <Text style={styles.unpaidNotes} numberOfLines={1}>
                            {payment.notes}
                          </Text>
                        )}
                      </View>
                    ))}
                    {childrenWithoutPayments.map((child) => (
                      <View key={child.id} style={styles.unpaidItem}>
                        <View style={styles.unpaidItemContent}>
                          <Text style={styles.unpaidChildName}>
                            {child.first_name} {child.last_name}
                          </Text>
                          <View>
                            <Text style={styles.unpaidAmount}>${defaultAmount.toFixed(2)}</Text>
                            <Text style={styles.noPaymentText}>No payment record</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </>
            )}
          </Card>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  contentContainer: {
    padding: theme.spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  monthCard: {
    marginBottom: theme.spacing.lg,
  },
  monthTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.md,
  },
  monthTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.headingText,
    letterSpacing: -0.3,
  },
  monthTotals: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.borderLight,
    marginBottom: theme.spacing.sm,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.colors.bodyText,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.colors.primary,
  },
  monthSubtotals: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: theme.spacing.sm,
  },
  subtotalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
  },
  paidLabel: {
    fontSize: 14,
    color: theme.colors.mutedText,
  },
  paidAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.success,
  },
  unpaidLabel: {
    fontSize: 14,
    color: theme.colors.mutedText,
  },
  unpaidAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.warning,
  },
  unpaidHeader: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  unpaidHeaderContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  unpaidHeaderText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.warning,
  },
  unpaidList: {
    marginTop: theme.spacing.sm,
    gap: theme.spacing.sm,
  },
  unpaidItem: {
    backgroundColor: `${theme.colors.warning}10`,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    borderLeftWidth: 3,
    borderLeftColor: theme.colors.warning,
  },
  unpaidItemContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unpaidChildName: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.colors.headingText,
  },
  unpaidNotes: {
    fontSize: 13,
    color: theme.colors.mutedText,
    marginTop: theme.spacing.xs,
    fontStyle: 'italic',
  },
  noPaymentText: {
    fontSize: 14,
    color: theme.colors.danger,
    fontWeight: '500',
    fontStyle: 'italic',
  },
});

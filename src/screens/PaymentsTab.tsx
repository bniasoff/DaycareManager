import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { DollarSign, Plus, Edit2, Trash2, Calendar } from 'lucide-react-native';
import { parseISO, format, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { usePayments } from '../hooks/usePayments';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { PaymentForm } from '../components/forms/PaymentForm';
import { Payment, PaymentInput } from '../types';
import { theme } from '../lib/theme';

interface PaymentsTabProps {
  childId: string;
}

export const PaymentsTab: React.FC<PaymentsTabProps> = ({ childId }) => {
  const { payments, loading, error, createPayment, updatePayment, deletePayment } = usePayments(childId);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const summary = useMemo(() => {
    const totalAmount = payments.reduce(
      (sum, payment) => sum + payment.amount,
      0
    );

    const lastPayment = payments[0]; // Get first payment (newest) since array is in descending order

    return {
      totalAmount,
      lastPaymentDate: lastPayment ? format(parseISO(lastPayment.payment_date), 'MMM yyyy') : 'N/A',
    };
  }, [payments]);

  const handleAdd = async (data: Omit<PaymentInput, 'child_id'>) => {
    // Check if payment already exists for this month
    const paymentDate = parseISO(data.payment_date);
    const paymentMonth = format(paymentDate, 'yyyy-MM');

    const existingPayment = payments.find(payment => {
      const existingDate = parseISO(payment.payment_date);
      const existingMonth = format(existingDate, 'yyyy-MM');
      return existingMonth === paymentMonth;
    });

    if (existingPayment) {
      alert(`A payment already exists for ${format(paymentDate, 'MMMM yyyy')}. Please edit the existing payment instead.`);
      setFormLoading(false);
      return;
    }

    setFormLoading(true);
    const result = await createPayment({
      ...data,
      child_id: childId,
    });
    setFormLoading(false);
    if (result) {
      setShowAddModal(false);
    }
  };

  const handleEdit = async (data: Omit<PaymentInput, 'child_id'>) => {
    if (!selectedPayment) return;

    // Check if another payment already exists for this month (excluding current payment)
    const paymentDate = parseISO(data.payment_date);
    const paymentMonth = format(paymentDate, 'yyyy-MM');

    const existingPayment = payments.find(payment => {
      if (payment.id === selectedPayment.id) return false; // Skip current payment
      const existingDate = parseISO(payment.payment_date);
      const existingMonth = format(existingDate, 'yyyy-MM');
      return existingMonth === paymentMonth;
    });

    if (existingPayment) {
      alert(`A payment already exists for ${format(paymentDate, 'MMMM yyyy')}. Please choose a different month.`);
      setFormLoading(false);
      return;
    }

    setFormLoading(true);
    const success = await updatePayment(selectedPayment.id, data);
    setFormLoading(false);
    if (success) {
      setShowEditModal(false);
      setSelectedPayment(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedPayment) return;
    setFormLoading(true);
    const success = await deletePayment(selectedPayment.id);
    setFormLoading(false);
    if (success) {
      setShowDeleteDialog(false);
      setSelectedPayment(null);
    }
  };

  const openEditModal = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowEditModal(true);
  };

  const openDeleteDialog = (payment: Payment) => {
    setSelectedPayment(payment);
    setShowDeleteDialog(true);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const renderPaymentRow = ({ item }: { item: Payment }) => (
    <View style={[styles.paymentCard, !item.paid && styles.paymentCardUnpaid]}>
      <View style={styles.paymentHeader}>
        <View style={styles.paymentMainInfo}>
          <View style={styles.dateContainer}>
            <Calendar size={20} stroke={theme.colors.primary} />
            <Text style={styles.dateText}>
              {format(parseISO(item.payment_date), 'MMM yyyy')}
            </Text>
            {item.paid && (
              <View style={styles.paidBadge}>
                <Text style={styles.paidBadgeText}>PAID</Text>
              </View>
            )}
            {!item.paid && (
              <View style={styles.unpaidBadge}>
                <Text style={styles.unpaidBadgeText}>UNPAID</Text>
              </View>
            )}
          </View>
          <Text style={styles.amountText}>
            {formatCurrency(item.amount)}
          </Text>
        </View>
        <View style={styles.actionsCell}>
          <TouchableOpacity
            onPress={() => openEditModal(item)}
            style={styles.actionButton}
          >
            <Edit2 size={20} stroke={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => openDeleteDialog(item)}
            style={styles.actionButton}
          >
            <Trash2 size={20} stroke={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
      {item.notes && (
        <View style={styles.notesContainer}>
          <Text style={styles.notesText}>{item.notes}</Text>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      {error && <ErrorMessage message={error} />}

      {payments.length === 0 ? (
        <EmptyState
          icon={<DollarSign size={64} stroke={theme.colors.placeholder} />}
          title="No Payments Yet"
          message="Start tracking payments for this child."
          actionLabel="Add Payment"
          onAction={() => setShowAddModal(true)}
        />
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerButtonContainer}>
            <Button
              title="Add Payment"
              onPress={() => setShowAddModal(true)}
              variant="primary"
              icon={<Plus size={20} stroke="#FFFFFF" />}
            />
          </View>

          <View style={styles.summaryContainer}>
            <Card style={styles.summaryCard}>
              <View style={styles.summaryRow}>
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Total Paid</Text>
                  <Text style={styles.summaryValue}>
                    {formatCurrency(summary.totalAmount)}
                  </Text>
                </View>
                <View style={styles.summaryDivider} />
                <View style={styles.summaryItem}>
                  <Text style={styles.summaryLabel}>Last Payment</Text>
                  <Text style={styles.summaryValue}>{summary.lastPaymentDate}</Text>
                </View>
              </View>
            </Card>
          </View>

          <View style={styles.paymentsListContainer}>
            <FlatList
              data={payments}
              renderItem={renderPaymentRow}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
            />
          </View>
        </ScrollView>
      )}

      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Payment"
      >
        <PaymentForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
        />
      </Modal>

      <Modal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedPayment(null);
        }}
        title="Edit Payment"
      >
        <PaymentForm
          onSubmit={handleEdit}
          onCancel={() => {
            setShowEditModal(false);
            setSelectedPayment(null);
          }}
          initialData={selectedPayment || undefined}
          loading={formLoading}
        />
      </Modal>

      <ConfirmDialog
        visible={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedPayment(null);
        }}
        onConfirm={handleDelete}
        title="Delete Payment"
        message="Are you sure you want to delete this payment record?"
        loading={formLoading}
      />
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
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  headerButtonContainer: {
    marginBottom: theme.spacing.lg,
  },
  summaryContainer: {
    marginBottom: theme.spacing.xl,
  },
  summaryCard: {
    padding: theme.spacing.xxl,
    backgroundColor: `${theme.colors.primary}08`,
    borderWidth: 1,
    borderColor: `${theme.colors.primary}20`,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryDivider: {
    width: 1,
    height: 48,
    backgroundColor: `${theme.colors.primary}30`,
    marginHorizontal: theme.spacing.lg,
  },
  summaryLabel: {
    fontSize: 13,
    color: theme.colors.mutedText,
    marginBottom: 6,
    textAlign: 'center',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  summaryValue: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.colors.primary,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  paymentsListContainer: {
    gap: theme.spacing.md,
  },
  separator: {
    height: theme.spacing.md,
  },
  paymentCard: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing.lg,
    ...theme.shadows.md,
  },
  paymentCardUnpaid: {
    borderLeftWidth: 4,
    borderLeftColor: theme.colors.danger,
  },
  paymentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  paymentMainInfo: {
    flex: 1,
    gap: theme.spacing.md,
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
  },
  dateText: {
    fontSize: 18,
    fontWeight: '600',
    color: theme.colors.bodyText,
  },
  paidBadge: {
    backgroundColor: theme.colors.success,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  paidBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  unpaidBadge: {
    backgroundColor: theme.colors.danger,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.sm,
  },
  unpaidBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  amountText: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.colors.success,
    letterSpacing: -0.5,
  },
  notesContainer: {
    marginTop: theme.spacing.md,
    paddingTop: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  notesText: {
    fontSize: 14,
    color: theme.colors.mutedText,
    lineHeight: 20,
  },
  actionsCell: {
    flexDirection: 'row',
    gap: theme.spacing.xs,
    marginLeft: theme.spacing.md,
  },
  actionButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
  },
});

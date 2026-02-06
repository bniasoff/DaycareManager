import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Baby, Plus, Edit2, Trash2, FileText } from 'lucide-react-native';
import { parseISO, format, differenceInYears, differenceInMonths, differenceInDays, addYears, addMonths } from 'date-fns';
import { useChildren } from '../hooks/useChildren';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ChildForm } from '../components/forms/ChildForm';
import { Child, ChildInput } from '../types';
import { theme } from '../lib/theme';

interface ChildrenScreenProps {
  schoolYear: string;
}

export const ChildrenScreen: React.FC<ChildrenScreenProps> = ({ schoolYear }) => {
  const router = useRouter();
  const { children, loading, error, createChild, updateChild, deleteChild } = useChildren(schoolYear);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [formLoading, setFormLoading] = useState(false);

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

  const handleAdd = async (data: Omit<ChildInput, 'school_year'>) => {
    setFormLoading(true);
    const result = await createChild({ ...data, school_year: schoolYear });
    setFormLoading(false);
    if (result) {
      setShowAddModal(false);
      router.push(`/child/${result.id}?tab=parents`);
    }
  };

  const handleEdit = async (data: Omit<ChildInput, 'school_year'>) => {
    if (!selectedChild) return;
    setFormLoading(true);
    const success = await updateChild(selectedChild.id, { ...data, school_year: selectedChild.school_year });
    setFormLoading(false);
    if (success) {
      setShowEditModal(false);
      router.push(`/child/${selectedChild.id}?tab=parents`);
      setSelectedChild(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedChild) return;
    setFormLoading(true);
    const success = await deleteChild(selectedChild.id);
    setFormLoading(false);
    if (success) {
      setShowDeleteDialog(false);
      setSelectedChild(null);
    }
  };

  const openEditModal = (child: Child) => {
    setSelectedChild(child);
    setShowEditModal(true);
  };

  const openDeleteDialog = (child: Child) => {
    setSelectedChild(child);
    setShowDeleteDialog(true);
  };

  const renderChild = ({ item }: { item: Child }) => (
    <Card
      pressable
      onPress={() => router.push(`/child/${item.id}`)}
      style={styles.childCard}
    >
      <View style={styles.childHeader}>
        <View style={styles.childInfo}>
          <Text style={styles.childName}>
            {item.first_name} {item.last_name}
          </Text>
          <View style={styles.dobRow}>
            <Text style={styles.childDetail}>
              {format(parseISO(item.date_of_birth), 'MMM d, yyyy')}
            </Text>
            <View style={styles.ageBadge}>
              <Text style={styles.ageBadgeText}>{getAge(item.date_of_birth)}</Text>
            </View>
          </View>
          {item.notes && (
            <View style={styles.notesContainer}>
              <FileText size={14} stroke={theme.colors.mutedText} />
              <Text style={styles.notesText} numberOfLines={2}>
                {item.notes}
              </Text>
            </View>
          )}
        </View>
        <View style={styles.actions}>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              openEditModal(item);
            }}
            style={styles.actionButton}
          >
            <Edit2 size={20} stroke={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={(e) => {
              e.stopPropagation();
              openDeleteDialog(item);
            }}
            style={styles.actionButton}
          >
            <Trash2 size={20} stroke={theme.colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error && <ErrorMessage message={error} />}

      {children.length === 0 ? (
        <EmptyState
          icon={<Baby size={64} stroke={theme.colors.placeholder} />}
          title="No Children Yet"
          message="Start by adding your first child to the daycare system."
          actionLabel="Add Child"
          onAction={() => setShowAddModal(true)}
        />
      ) : (
        <>
          <View style={styles.header}>
            <Button
              title="Add Child"
              onPress={() => setShowAddModal(true)}
              variant="primary"
              icon={<Plus size={20} stroke="#FFFFFF" />}
            />
          </View>
          <FlatList
            data={children}
            renderItem={renderChild}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        </>
      )}

      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Child"
      >
        <ChildForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
        />
      </Modal>

      <Modal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedChild(null);
        }}
        title="Edit Child"
      >
        <ChildForm
          onSubmit={handleEdit}
          onCancel={() => {
            setShowEditModal(false);
            setSelectedChild(null);
          }}
          initialData={selectedChild || undefined}
          loading={formLoading}
        />
      </Modal>

      <ConfirmDialog
        visible={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedChild(null);
        }}
        onConfirm={handleDelete}
        title="Delete Child"
        message={`Are you sure you want to delete ${selectedChild?.first_name} ${selectedChild?.last_name}? This will also delete all associated parents, contacts, and payments.`}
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
  header: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.md,
  },
  list: {
    paddingHorizontal: theme.spacing.lg,
    paddingBottom: theme.spacing.lg,
  },
  childCard: {
    marginBottom: theme.spacing.lg,
  },
  childHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  childInfo: {
    flex: 1,
  },
  childName: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.colors.headingText,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  dobRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.sm,
  },
  childDetail: {
    fontSize: 14,
    color: theme.colors.bodyText,
  },
  ageBadge: {
    backgroundColor: `${theme.colors.accent}15`,
    paddingHorizontal: theme.spacing.md,
    paddingVertical: 4,
    borderRadius: theme.borderRadius.full,
  },
  ageBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.accent,
    letterSpacing: 0.2,
  },
  notesContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: theme.spacing.xs,
    marginTop: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
  },
  notesText: {
    flex: 1,
    fontSize: 13,
    color: theme.colors.bodyText,
    lineHeight: 18,
  },
  actions: {
    flexDirection: 'column',
    gap: theme.spacing.sm,
  },
  actionButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
  },
});

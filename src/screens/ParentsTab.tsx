import React, { useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { UserCircle, Plus, Edit2, Trash2, Phone } from 'lucide-react-native';
import { useParents } from '../hooks/useParents';
import { useChild } from '../hooks/useChild';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ParentForm } from '../components/forms/ParentForm';
import { Parent, ParentInput } from '../types';
import { theme } from '../lib/theme';

interface ParentsTabProps {
  childId: string;
}

export const ParentsTab: React.FC<ParentsTabProps> = ({ childId }) => {
  const { parents, loading, error, createParent, updateParent, deleteParent } = useParents(childId);
  const { child } = useChild(childId);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedParent, setSelectedParent] = useState<Parent | null>(null);
  const [selectedParentType, setSelectedParentType] = useState<'mother' | 'father'>('mother');
  const [formLoading, setFormLoading] = useState(false);

  const mother = parents.find((p) => p.parent_type === 'mother');
  const father = parents.find((p) => p.parent_type === 'father');

  const handleAdd = async (data: Omit<ParentInput, 'child_id' | 'parent_type'>) => {
    setFormLoading(true);
    const result = await createParent({
      ...data,
      child_id: childId,
      parent_type: selectedParentType,
    });
    setFormLoading(false);
    if (result) {
      setShowAddModal(false);
    }
  };

  const handleEdit = async (data: Omit<ParentInput, 'child_id' | 'parent_type'>) => {
    if (!selectedParent) return;
    setFormLoading(true);
    const success = await updateParent(selectedParent.id, data);
    setFormLoading(false);
    if (success) {
      setShowEditModal(false);
      setSelectedParent(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedParent) return;
    setFormLoading(true);
    const success = await deleteParent(selectedParent.id);
    setFormLoading(false);
    if (success) {
      setShowDeleteDialog(false);
      setSelectedParent(null);
    }
  };

  const openAddModal = (parentType: 'mother' | 'father') => {
    setSelectedParentType(parentType);
    setShowAddModal(true);
  };

  const openEditModal = (parent: Parent) => {
    setSelectedParent(parent);
    setSelectedParentType(parent.parent_type);
    setShowEditModal(true);
  };

  const openDeleteDialog = (parent: Parent) => {
    setSelectedParent(parent);
    setShowDeleteDialog(true);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  const renderParentCard = (parent: Parent | undefined, type: 'mother' | 'father') => {
    const title = type === 'mother' ? 'Mother' : 'Father';

    return (
      <Card style={styles.parentCard}>
        <Text style={styles.parentType}>{title}</Text>
        {parent ? (
          <>
            <View style={styles.parentInfo}>
              <View style={{
                width: 64,
                height: 64,
                borderRadius: theme.borderRadius.full,
                backgroundColor: `${theme.colors.primary}15`,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
                <UserCircle size={36} stroke={theme.colors.primary} />
              </View>
              <View style={styles.parentDetails}>
                <Text style={styles.parentName}>
                  {parent.first_name} {parent.last_name}
                </Text>
                {parent.phone && (
                  <TouchableOpacity
                    onPress={() => Linking.openURL(`tel:${parent.phone}`)}
                    style={styles.phoneButton}
                  >
                    <Phone size={16} stroke={theme.colors.primary} />
                    <Text style={styles.parentPhone}>{parent.phone}</Text>
                  </TouchableOpacity>
                )}
                {parent.address && (
                  <Text style={styles.parentAddress} numberOfLines={2}>
                    {parent.address}
                  </Text>
                )}
              </View>
            </View>
            <View style={styles.parentActions}>
              <TouchableOpacity
                onPress={() => openEditModal(parent)}
                style={styles.actionButton}
              >
                <Edit2 size={18} stroke={theme.colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => openDeleteDialog(parent)}
                style={styles.actionButton}
              >
                <Trash2 size={18} stroke={theme.colors.danger} />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <TouchableOpacity
            style={styles.addParent}
            onPress={() => openAddModal(type)}
          >
            <View style={{
              width: 56,
              height: 56,
              borderRadius: theme.borderRadius.full,
              backgroundColor: `${theme.colors.primary}10`,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 2,
              borderColor: `${theme.colors.primary}30`,
              borderStyle: 'dashed',
            }}>
              <Plus size={28} stroke={theme.colors.primary} />
            </View>
            <Text style={styles.addParentText}>Add {title}</Text>
          </TouchableOpacity>
        )}
      </Card>
    );
  };

  return (
    <View style={styles.container}>
      {error && <ErrorMessage message={error} />}

      <View style={styles.parentsGrid}>
        {renderParentCard(mother, 'mother')}
        {renderParentCard(father, 'father')}
      </View>

      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={`Add ${selectedParentType === 'mother' ? 'Mother' : 'Father'}`}
      >
        <ParentForm
          parentType={selectedParentType}
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
          childLastName={child?.last_name}
          otherParentAddress={selectedParentType === 'mother' ? father?.address : mother?.address}
        />
      </Modal>

      <Modal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedParent(null);
        }}
        title={`Edit ${selectedParentType === 'mother' ? 'Mother' : 'Father'}`}
      >
        <ParentForm
          parentType={selectedParentType}
          onSubmit={handleEdit}
          onCancel={() => {
            setShowEditModal(false);
            setSelectedParent(null);
          }}
          initialData={selectedParent || undefined}
          loading={formLoading}
          otherParentAddress={selectedParentType === 'mother' ? father?.address : mother?.address}
        />
      </Modal>

      <ConfirmDialog
        visible={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedParent(null);
        }}
        onConfirm={handleDelete}
        title="Delete Parent"
        message={`Are you sure you want to delete ${selectedParent?.first_name} ${selectedParent?.last_name}?`}
        loading={formLoading}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  parentsGrid: {
    flexDirection: 'row',
    gap: theme.spacing.md,
  },
  parentCard: {
    flex: 1,
    minHeight: 180,
  },
  parentType: {
    fontSize: 12,
    fontWeight: '700',
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  parentInfo: {
    flexDirection: 'column',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  parentDetails: {
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  parentName: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.headingText,
    marginBottom: 6,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    justifyContent: 'center',
  },
  parentPhone: {
    fontSize: 14,
    color: theme.colors.primary,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  parentAddress: {
    fontSize: 13,
    color: theme.colors.mutedText,
    textAlign: 'center',
    marginTop: theme.spacing.xs,
    paddingHorizontal: theme.spacing.sm,
  },
  parentActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.borderLight,
    paddingTop: theme.spacing.md,
    marginTop: 'auto',
  },
  actionButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
  },
  addParent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: theme.spacing.xxxl,
    flex: 1,
  },
  addParentText: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.colors.primary,
    marginTop: theme.spacing.md,
    letterSpacing: 0.2,
  },
});

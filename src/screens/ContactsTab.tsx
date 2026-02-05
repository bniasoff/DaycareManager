import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Linking } from 'react-native';
import { Users, Plus, Edit2, Trash2, Phone } from 'lucide-react-native';
import { useContacts } from '../hooks/useContacts';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorMessage } from '../components/ui/ErrorMessage';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ContactForm } from '../components/forms/ContactForm';
import { Contact, ContactInput } from '../types';
import { theme } from '../lib/theme';

interface ContactsTabProps {
  childId: string;
}

export const ContactsTab: React.FC<ContactsTabProps> = ({ childId }) => {
  const { contacts, loading, error, createContact, updateContact, deleteContact } = useContacts(childId);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const handleAdd = async (data: Omit<ContactInput, 'child_id'>) => {
    setFormLoading(true);
    const result = await createContact({
      ...data,
      child_id: childId,
    });
    setFormLoading(false);
    if (result) {
      setShowAddModal(false);
    }
  };

  const handleEdit = async (data: Omit<ContactInput, 'child_id'>) => {
    if (!selectedContact) return;
    setFormLoading(true);
    const success = await updateContact(selectedContact.id, data);
    setFormLoading(false);
    if (success) {
      setShowEditModal(false);
      setSelectedContact(null);
    }
  };

  const handleDelete = async () => {
    if (!selectedContact) return;
    setFormLoading(true);
    const success = await deleteContact(selectedContact.id);
    setFormLoading(false);
    if (success) {
      setShowDeleteDialog(false);
      setSelectedContact(null);
    }
  };

  const openEditModal = (contact: Contact) => {
    setSelectedContact(contact);
    setShowEditModal(true);
  };

  const openDeleteDialog = (contact: Contact) => {
    setSelectedContact(contact);
    setShowDeleteDialog(true);
  };

  const renderContact = ({ item }: { item: Contact }) => (
    <Card style={styles.contactCard}>
      <View style={styles.contactHeader}>
        <View style={styles.contactInfo}>
          <Badge relationship={item.relationship} />
          <Text style={styles.contactName}>
            {item.first_name} {item.last_name}
          </Text>
          {item.phone && (
            <TouchableOpacity
              onPress={() => Linking.openURL(`tel:${item.phone}`)}
              style={styles.phoneButton}
            >
              <Phone size={16} stroke={theme.colors.primary} />
              <Text style={styles.contactPhone}>{item.phone}</Text>
            </TouchableOpacity>
          )}
          {item.notes && <Text style={styles.contactNotes}>{item.notes}</Text>}
        </View>
        <View style={styles.actions}>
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

      {contacts.length === 0 ? (
        <EmptyState
          icon={<Users size={64} stroke={theme.colors.placeholder} />}
          title="No Contacts Yet"
          message="Add emergency contacts and other important people for this child."
          actionLabel="Add Contact"
          onAction={() => setShowAddModal(true)}
        />
      ) : (
        <>
          <FlatList
            data={contacts}
            renderItem={renderContact}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />

          <View style={styles.fab}>
            <Button
              title="Add Contact"
              onPress={() => setShowAddModal(true)}
              variant="primary"
              icon={<Plus size={20} stroke="#FFFFFF" />}
            />
          </View>
        </>
      )}

      <Modal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Contact"
      >
        <ContactForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
          loading={formLoading}
        />
      </Modal>

      <Modal
        visible={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedContact(null);
        }}
        title="Edit Contact"
      >
        <ContactForm
          onSubmit={handleEdit}
          onCancel={() => {
            setShowEditModal(false);
            setSelectedContact(null);
          }}
          initialData={selectedContact || undefined}
          loading={formLoading}
        />
      </Modal>

      <ConfirmDialog
        visible={showDeleteDialog}
        onClose={() => {
          setShowDeleteDialog(false);
          setSelectedContact(null);
        }}
        onConfirm={handleDelete}
        title="Delete Contact"
        message={`Are you sure you want to delete ${selectedContact?.first_name} ${selectedContact?.last_name}?`}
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
  list: {
    padding: theme.spacing.lg,
    paddingBottom: 100,
  },
  contactCard: {
    marginBottom: theme.spacing.lg,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.md,
  },
  contactInfo: {
    flex: 1,
    gap: theme.spacing.sm,
  },
  contactName: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.colors.headingText,
    letterSpacing: -0.3,
  },
  phoneButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.spacing.xs,
    alignSelf: 'flex-start',
  },
  contactPhone: {
    fontSize: 14,
    color: theme.colors.primary,
    textDecorationLine: 'underline',
  },
  contactNotes: {
    fontSize: 14,
    color: theme.colors.mutedText,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  actions: {
    flexDirection: 'row',
    gap: theme.spacing.sm,
  },
  actionButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.background,
  },
  fab: {
    position: 'absolute',
    bottom: theme.spacing.xl,
    left: theme.spacing.lg,
    right: theme.spacing.lg,
  },
});

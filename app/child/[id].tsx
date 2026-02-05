import React from 'react';
import { Stack, useLocalSearchParams } from 'expo-router';
import { ChildDetailScreen } from '../../src/screens/ChildDetailScreen';

export default function ChildDetailPage() {
  const { id, tab } = useLocalSearchParams<{ id: string; tab?: string }>();

  if (!id) {
    return null;
  }

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Child Details',
        }}
      />
      <ChildDetailScreen childId={id} initialTab={tab as 'parents' | 'contacts' | 'payments' | undefined} />
    </>
  );
}

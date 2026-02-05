import React from 'react';
import { Stack } from 'expo-router';
import { SettingsScreen } from '@/screens/SettingsScreen';

export default function SettingsPage() {
  return (
    <>
      <Stack.Screen options={{ title: 'Settings' }} />
      <SettingsScreen />
    </>
  );
}

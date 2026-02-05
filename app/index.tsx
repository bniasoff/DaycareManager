import React from 'react';
import { TouchableOpacity } from 'react-native';
import { Stack, useRouter } from 'expo-router';
import { Settings } from 'lucide-react-native';
import { ChildrenScreen } from '@/screens/ChildrenScreen';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <>
      <Stack.Screen
        options={{
          title: 'Daycare Manager',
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
      <ChildrenScreen />
    </>
  );
}

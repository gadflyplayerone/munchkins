import { Stack } from 'expo-router';
import { useEffect } from 'react';
import { LogBox } from 'react-native';

export default function RootLayout() {
  useEffect(() => {
    LogBox.ignoreLogs(['Non-serializable values were found in the navigation state']);
  }, []);

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#0b0416' },
        headerTintColor: '#f4f4f4',
        contentStyle: { backgroundColor: '#050505' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Munchkins Marketplace' }} />
      <Stack.Screen name="chat" options={{ title: 'Chat with Munchkin' }} />
    </Stack>
  );
}

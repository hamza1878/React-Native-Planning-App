import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'none', // This is the correct property for Stack
      }}
    >
      <Stack.Screen name="tabs_Employee" />
      {/* Add other screens here */}
    </Stack>
  );
}
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { DrinksProvider } from '../src/hooks/useDrinks';

export default function RootLayout() {
  return (
    <DrinksProvider>
      <StatusBar style="dark" backgroundColor="#FDF6EC" />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="drink" options={{ headerShown: false }} />
      </Stack>
    </DrinksProvider>
  );
}

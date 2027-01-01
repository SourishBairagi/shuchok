import { BalooDa2_400Regular, BalooDa2_600SemiBold, BalooDa2_700Bold, useFonts } from '@expo-google-fonts/baloo-da-2';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { StateProvider } from '../state';

export default function Layout() {
  const [loaded, error] = useFonts({ BalooDa2_400Regular, BalooDa2_600SemiBold, BalooDa2_700Bold });
  if (!loaded && !error) return null; // on a font error, carry on with the system font
  return (
    <StateProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#fff' } }} />
    </StateProvider>
  );
}

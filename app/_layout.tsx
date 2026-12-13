import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  // Not gated on purpose: text renders immediately in the fallback serif and swaps when the font arrives.
  useFonts({
    Fraunces_600SemiBold: require('../assets/fonts/Fraunces_600SemiBold.ttf'),
    Fraunces_400Regular_Italic: require('../assets/fonts/Fraunces_400Regular_Italic.ttf'),
  });
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }} />
    </>
  );
}

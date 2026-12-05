import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors } from '@/constants/theme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={Math.min(size, 22)} color={color} />;

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.bg, borderTopColor: colors.border, height: 60 },
        tabBarLabelStyle: { fontSize: 12, lineHeight: 16, marginBottom: 4 },
        tabBarIconStyle: { marginTop: 4 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Scan', tabBarIcon: icon('camera-outline') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('time-outline') }} />
      <Tabs.Screen name="about" options={{ title: 'About', tabBarIcon: icon('information-circle-outline') }} />
    </Tabs>
  );
}

import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { colors } from '@/constants/theme';
import { useIsWide } from '@/hooks/useIsWide';

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={Math.min(size, 22)} color={color} />;

export default function TabLayout() {
  const wide = useIsWide();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: wide ? 'left' : 'bottom',
        tabBarVariant: wide ? 'material' : 'uikit',
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarActiveBackgroundColor: wide ? colors.accentSoft : undefined,
        tabBarStyle: wide
          ? { backgroundColor: colors.card, borderRightColor: colors.border, width: 220, minWidth: 220, maxWidth: 220, flexGrow: 0, flexBasis: 220, paddingTop: 24 }
          : { backgroundColor: colors.card, borderTopColor: colors.border, height: 60 },
        tabBarLabelStyle: { fontSize: wide ? 15 : 12, lineHeight: 16, marginBottom: wide ? 0 : 4, fontWeight: '600' },
        tabBarIconStyle: wide ? undefined : { marginTop: 4 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Scan', tabBarIcon: icon('camera-outline') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('bar-chart-outline') }} />
      <Tabs.Screen name="about" options={{ title: 'About', tabBarIcon: icon('information-circle-outline') }} />
    </Tabs>
  );
}

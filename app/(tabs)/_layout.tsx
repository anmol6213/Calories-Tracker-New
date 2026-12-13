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
        tabBarActiveTintColor: wide ? colors.cream : colors.accent,
        tabBarInactiveTintColor: wide ? '#B9A794' : colors.muted,
        tabBarActiveBackgroundColor: wide ? 'rgba(255,248,234,0.12)' : undefined,
        tabBarStyle: wide
          ? { backgroundColor: colors.ink, borderRightWidth: 0, width: 220, minWidth: 220, maxWidth: 220, flexGrow: 0, flexBasis: 220, paddingTop: 28 }
          : { backgroundColor: colors.card, borderTopColor: colors.border, height: 62 },
        tabBarLabelStyle: { fontSize: wide ? 15 : 12, lineHeight: 16, marginBottom: wide ? 0 : 4, fontWeight: '700' },
        tabBarIconStyle: wide ? undefined : { marginTop: 4 },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: icon('restaurant-outline') }} />
      <Tabs.Screen name="history" options={{ title: 'History', tabBarIcon: icon('bar-chart-outline') }} />
      <Tabs.Screen name="about" options={{ title: 'About', tabBarIcon: icon('information-circle-outline') }} />
    </Tabs>
  );
}

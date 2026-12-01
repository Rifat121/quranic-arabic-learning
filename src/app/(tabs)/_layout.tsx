import { ColorValue } from 'react-native';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme/ThemeContext';

type IconName = keyof typeof Ionicons.glyphMap;
const tab = (title: string, active: IconName, idle: IconName) => ({
  title,
  tabBarIcon: ({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) => <Ionicons name={focused ? active : idle} size={size} color={color as string} />,
});

export default function TabsLayout() {
  const { theme } = useAppTheme();
  const c = theme.colors;
  return (
    <Tabs screenOptions={{ tabBarActiveTintColor: c.primary, tabBarInactiveTintColor: c.muted, tabBarStyle: { backgroundColor: c.card, borderTopColor: c.border }, headerStyle: { backgroundColor: c.card }, headerTintColor: c.text }}>
      <Tabs.Screen name="index" options={tab('Home', 'home', 'home-outline')} />
      <Tabs.Screen name="learn" options={tab('Roots', 'school', 'school-outline')} />
      <Tabs.Screen name="quran" options={tab('Quran', 'book', 'book-outline')} />
      <Tabs.Screen name="practice" options={tab('Practice', 'fitness', 'fitness-outline')} />
      <Tabs.Screen name="progress" options={tab('Progress', 'stats-chart', 'stats-chart-outline')} />
      <Tabs.Screen name="settings" options={tab('Settings', 'settings', 'settings-outline')} />
    </Tabs>
  );
}

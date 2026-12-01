import { ReactNode } from 'react';
import { Pressable, ScrollView, Text, TextProps, View, ViewStyle } from 'react-native';
import { useAppTheme } from '../theme/ThemeContext';

export function Page({ children }: { children: ReactNode }) {
  const { theme } = useAppTheme();
  return <ScrollView style={{ backgroundColor: theme.colors.bg }} contentContainerStyle={{ padding: 20, gap: 12 }}>{children}</ScrollView>;
}

// Themed text: size is scaled by the user's text-size setting.
export function T({ size = 16, muted, bold, color, style, ...rest }: TextProps & { size?: number; muted?: boolean; bold?: boolean; color?: string }) {
  const { theme, fs } = useAppTheme();
  return <Text {...rest} style={[{ fontSize: fs(size), color: color ?? (muted ? theme.colors.muted : theme.colors.text), fontWeight: bold ? '700' : '400' }, style]} />;
}

export function H({ children }: { children: ReactNode }) {
  return <T size={22} bold>{children}</T>;
}
export function P({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <T size={16} muted={muted} style={{ lineHeight: 24 }}>{children}</T>;
}

export function Btn({ label, onPress, secondary, icon }: { label: string; onPress: () => void; secondary?: boolean; icon?: ReactNode }) {
  const { theme, fs } = useAppTheme();
  const c = theme.colors;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={{ backgroundColor: secondary ? c.secondaryBg : c.primary, padding: 14, borderRadius: 10, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
      {icon}
      <Text style={{ color: secondary ? c.secondaryText : c.primaryText, fontSize: fs(16), fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { theme } = useAppTheme();
  return <View style={[{ backgroundColor: theme.colors.card, borderColor: theme.colors.border, borderWidth: 1, borderRadius: 12, padding: 14, gap: 6 }, style]}>{children}</View>;
}

export function Banner({ children }: { children: ReactNode }) {
  const { theme } = useAppTheme();
  return <View style={{ backgroundColor: theme.colors.secondaryBg, padding: 10, borderRadius: 8 }}><T bold color={theme.colors.secondaryText}>{children}</T></View>;
}

export function Empty({ children }: { children: ReactNode }) {
  const { theme } = useAppTheme();
  return <View style={{ padding: 16, borderRadius: 10, borderWidth: 1, borderColor: theme.colors.border, borderStyle: 'dashed' }}><T muted>{children}</T></View>;
}

export function ArabicText({ children, size = 32, center }: { children: ReactNode; size?: number; center?: boolean }) {
  const { theme, arabic } = useAppTheme();
  const s = arabic(size);
  return <Text style={{ fontSize: s, lineHeight: s * 1.9, writingDirection: 'rtl', textAlign: center ? 'center' : 'right', color: theme.colors.text }} selectable>{children}</Text>;
}

// A row of choices (one selected), used in Settings.
export function Choice<V extends string>({ value, options, onChange }: { value: V; options: { value: V; label: string }[]; onChange: (v: V) => void }) {
  const { theme, fs } = useAppTheme();
  const c = theme.colors;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable key={o.value} onPress={() => onChange(o.value)} accessibilityRole="button" accessibilityState={{ selected: on }}
            style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: on ? c.primary : c.border, backgroundColor: on ? c.primary : c.card }}>
            <Text style={{ color: on ? c.primaryText : c.text, fontSize: fs(15), fontWeight: on ? '700' : '400' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

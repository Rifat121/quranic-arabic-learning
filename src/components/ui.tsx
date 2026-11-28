import { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

export function Page({ children }: { children: ReactNode }) {
  return <ScrollView contentContainerStyle={s.page}>{children}</ScrollView>;
}
export function H({ children }: { children: ReactNode }) {
  return <Text style={s.h}>{children}</Text>;
}
export function P({ children, muted }: { children: ReactNode; muted?: boolean }) {
  return <Text style={[s.p, muted && s.muted]}>{children}</Text>;
}
export function Btn({ label, onPress, secondary }: { label: string; onPress: () => void; secondary?: boolean }) {
  return (
    <Pressable onPress={onPress} style={[s.btn, secondary && s.btn2]} accessibilityRole="button">
      <Text style={[s.btnT, secondary && s.btnT2]}>{label}</Text>
    </Pressable>
  );
}
export function Banner({ children }: { children: ReactNode }) {
  return <View style={s.banner}><Text style={s.bannerT}>{children}</Text></View>;
}
export function Empty({ children }: { children: ReactNode }) {
  return <View style={s.empty}><Text style={s.muted}>{children}</Text></View>;
}
export function ArabicText({ children, size = 32 }: { children: ReactNode; size?: number }) {
  return <Text style={{ fontSize: size, lineHeight: size * 1.9, writingDirection: 'rtl', textAlign: 'right', color: '#111' }} selectable>{children}</Text>;
}

const s = StyleSheet.create({
  page: { padding: 20, gap: 12 },
  h: { fontSize: 22, fontWeight: '700', color: '#111' },
  p: { fontSize: 16, color: '#222', lineHeight: 24 },
  muted: { color: '#666' },
  btn: { backgroundColor: '#1b5e4b', padding: 14, borderRadius: 10, alignItems: 'center' },
  btn2: { backgroundColor: '#e6efec' },
  btnT: { color: '#fff', fontSize: 16, fontWeight: '600' },
  btnT2: { color: '#1b5e4b' },
  banner: { backgroundColor: '#fff3cd', padding: 10, borderRadius: 8 },
  bannerT: { color: '#7a5b00', fontWeight: '600' },
  empty: { padding: 16, borderRadius: 10, borderWidth: 1, borderColor: '#ddd', borderStyle: 'dashed' },
});

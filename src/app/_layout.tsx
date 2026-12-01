import { Stack, ThemeProvider as NavThemeProvider, DarkTheme, DefaultTheme } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { runMigrations } from '../database/migrations';
import { expoDriver } from '../database/expoDriver';
import { LearnerDbProvider } from '../database/LearnerDb';
import { AppThemeProvider, useAppTheme } from '../theme/ThemeContext';
import { ContentProvider } from '../features/content/ContentGate';

async function init(db: SQLiteDatabase) {
  await runMigrations(expoDriver(db));
}

function Navigation() {
  const { theme } = useAppTheme();
  const c = theme.colors;
  const base = theme.dark ? DarkTheme : DefaultTheme;
  return (
    <NavThemeProvider value={{ ...base, colors: { ...base.colors, primary: c.primary, background: c.bg, card: c.card, text: c.text, border: c.border } }}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome' }} />
        <Stack.Screen name="roots/[lesson]" options={{ title: 'Root lesson' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz' }} />
        <Stack.Screen name="attribution" options={{ title: 'Sources and licences' }} />
        <Stack.Screen name="typography" options={{ title: 'Arabic typography test' }} />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="qat.db" onInit={init}>
      <LearnerDbProvider>
        <AppThemeProvider>
          <ContentProvider>
            <Navigation />
          </ContentProvider>
        </AppThemeProvider>
      </LearnerDbProvider>
    </SQLiteProvider>
  );
}

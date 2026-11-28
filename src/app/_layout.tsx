import { Stack } from 'expo-router';
import { SQLiteProvider, type SQLiteDatabase } from 'expo-sqlite';
import { runMigrations } from '../database/migrations';
import { expoDriver } from '../database/expoDriver';
import { LearnerDbProvider } from '../database/LearnerDb';

async function init(db: SQLiteDatabase) {
  await runMigrations(expoDriver(db));
}

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="qat.db" onInit={init}>
      <LearnerDbProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ title: 'Welcome' }} />
        <Stack.Screen name="lesson/[day]" options={{ title: 'Lesson' }} />
        <Stack.Screen name="roots/[lesson]" options={{ title: 'Root lesson' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz' }} />
        <Stack.Screen name="attribution" options={{ title: 'Sources and licences' }} />
        <Stack.Screen name="typography" options={{ title: 'Arabic typography test' }} />
      </Stack>
      </LearnerDbProvider>
    </SQLiteProvider>
  );
}

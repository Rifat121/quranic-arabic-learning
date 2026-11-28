import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { useSQLiteContext } from 'expo-sqlite';
import { expoDriver } from '../../database/expoDriver';
import { getSetting, setSetting } from '../../database/profileRepo';
import { createBackup, parseBackup } from '../../features/backup/backup';
import { exportLearnerData, restoreLearnerData } from '../../features/backup/learnerBackup';
import { disableReminder, enableReminder } from '../../features/reminders/reminders';
import { formatTime, shiftTime, type TimeOfDay } from '../../features/reminders/reminderTime';
import { Btn, H, P, Page } from '../../components/ui';

export default function Settings() {
  const sqlite = useSQLiteContext();
  const router = useRouter();
  const [msg, setMsg] = useState('');
  const [reminderOn, setReminderOn] = useState(false);
  const [time, setTime] = useState<TimeOfDay>({ hour: 20, minute: 0 });

  useEffect(() => {
    (async () => {
      const d = expoDriver(sqlite);
      setReminderOn((await getSetting(d, 'reminderEnabled', '0')) === '1');
      setTime({ hour: Number(await getSetting(d, 'reminderHour', '20')), minute: Number(await getSetting(d, 'reminderMinute', '0')) });
    })();
  }, []);

  async function saveReminder(on: boolean, t: TimeOfDay) {
    const d = expoDriver(sqlite);
    const res = on ? await enableReminder(t) : await disableReminder();
    if (!res.ok) { setMsg(`Reminder not changed: ${res.reason}`); return; }
    await setSetting(d, 'reminderEnabled', on ? '1' : '0');
    await setSetting(d, 'reminderHour', String(t.hour));
    await setSetting(d, 'reminderMinute', String(t.minute));
    setReminderOn(on);
    setTime(t);
    setMsg(on ? `Reminder scheduled daily at ${formatTime(t)}.` : 'Reminder turned off.');
  }
  async function shift(delta: number) {
    const t = shiftTime(time, delta);
    if (reminderOn) await saveReminder(true, t);
    else { setTime(t); await setSetting(expoDriver(sqlite), 'reminderHour', String(t.hour)); await setSetting(expoDriver(sqlite), 'reminderMinute', String(t.minute)); }
  }

  async function exportBackup() {
    const data = await exportLearnerData(expoDriver(sqlite));
    const file = new File(Paths.cache, 'qat-backup.json');
    if (file.exists) file.delete();
    file.create();
    await file.write(createBackup(data, new Date().toISOString()));
    if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(file.uri);
    setMsg('Backup file created.');
  }

  async function restoreBackup() {
    const picked = await DocumentPicker.getDocumentAsync({ type: 'application/json' });
    if (picked.canceled) return;
    const res = parseBackup(await new File(picked.assets[0].uri).text());
    if (!res.ok) { setMsg(res.errors.join(' ')); return; }
    const s = res.summary;
    Alert.alert(
      'Replace my data with this backup?',
      `Created ${s.createdAt}\nLessons: ${s.completedLessons}\nQuiz attempts: ${s.quizAttempts}\nStudy days: ${s.studyDays}\nBookmarks: ${s.bookmarks}\nNotes: ${s.notes}\nRevision cards: ${s.revisionCards}\n\nAll current progress, bookmarks and notes will be replaced. Export a backup first if unsure.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Replace my data', style: 'destructive', onPress: async () => {
          try { await restoreLearnerData(expoDriver(sqlite), res.backup.data); setMsg('Backup restored.'); }
          catch (e) { setMsg(`Restore failed, nothing was changed: ${(e as Error).message}`); }
        } },
      ],
    );
  }

  return (
    <Page>
      <H>Settings</H>
      <H>Daily reminder</H>
      <P>Time: {formatTime(time)} ({reminderOn ? 'on' : 'off'})</P>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <View style={{ flex: 1 }}><Btn secondary label="-1 h" onPress={() => shift(-60)} /></View>
        <View style={{ flex: 1 }}><Btn secondary label="-15 m" onPress={() => shift(-15)} /></View>
        <View style={{ flex: 1 }}><Btn secondary label="+15 m" onPress={() => shift(15)} /></View>
        <View style={{ flex: 1 }}><Btn secondary label="+1 h" onPress={() => shift(60)} /></View>
      </View>
      <Btn label={reminderOn ? 'Turn reminder off' : 'Turn reminder on'} onPress={() => saveReminder(!reminderOn, time)} />
      <P muted>Needs notification permission. May not work inside Expo Go; test in the installed APK.</P>
      <H>Backup</H>
      <Btn label="Export backup" onPress={exportBackup} />
      <Btn secondary label="Restore from a backup file" onPress={restoreBackup} />
      <H>About</H>
      <Btn secondary label="Sources and licences" onPress={() => router.push('/attribution')} />
      {msg ? <P>{msg}</P> : null}
    </Page>
  );
}

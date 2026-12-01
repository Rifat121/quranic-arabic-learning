import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { useLearnerDb } from '../../database/LearnerDb';
import { getSetting, setSetting } from '../../database/profileRepo';
import { createBackup, parseBackup } from '../../features/backup/backup';
import { exportLearnerData, restoreLearnerData } from '../../features/backup/learnerBackup';
import { disableReminder, enableReminder } from '../../features/reminders/reminders';
import { formatTime, shiftTime, type TimeOfDay } from '../../features/reminders/reminderTime';
import { ACCENTS, SIZES, type Accent, type Mode, type Size } from '../../theme/theme';
import { useAppTheme } from '../../theme/ThemeContext';
import { ArabicText, Btn, Card, Choice, H, P, Page, T } from '../../components/ui';

const MODE_OPTIONS: { value: Mode; label: string }[] = [{ value: 'system', label: 'Phone setting' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }];
const SIZE_LABEL: Record<Size, string> = { small: 'Small', medium: 'Medium', large: 'Large', xlarge: 'Extra large' };
const SIZE_OPTIONS = SIZES.map((s) => ({ value: s, label: SIZE_LABEL[s] }));
const ACCENT_LABEL: Record<Accent, string> = { green: 'Green', blue: 'Blue', purple: 'Purple', brown: 'Brown' };
const ACCENT_OPTIONS = ACCENTS.map((a) => ({ value: a, label: ACCENT_LABEL[a] }));

export default function Settings() {
  const learner = useLearnerDb();
  const router = useRouter();
  const { settings, update, theme } = useAppTheme();
  const [msg, setMsg] = useState('');
  const [reminderOn, setReminderOn] = useState(false);
  const [time, setTime] = useState<TimeOfDay>({ hour: 20, minute: 0 });

  useEffect(() => {
    (async () => {
      setReminderOn((await getSetting(learner, 'reminderEnabled', '0')) === '1');
      setTime({ hour: Number(await getSetting(learner, 'reminderHour', '20')), minute: Number(await getSetting(learner, 'reminderMinute', '0')) });
    })();
  }, []);

  async function saveReminder(on: boolean, t: TimeOfDay) {
    const res = on ? await enableReminder(t) : await disableReminder();
    if (!res.ok) { setMsg(`Reminder not changed: ${res.reason}`); return; }
    await setSetting(learner, 'reminderEnabled', on ? '1' : '0');
    await setSetting(learner, 'reminderHour', String(t.hour));
    await setSetting(learner, 'reminderMinute', String(t.minute));
    setReminderOn(on);
    setTime(t);
    setMsg(on ? `Reminder scheduled daily at ${formatTime(t)}.` : 'Reminder turned off.');
  }
  async function shift(delta: number) {
    const t = shiftTime(time, delta);
    if (reminderOn) await saveReminder(true, t);
    else { setTime(t); await setSetting(learner, 'reminderHour', String(t.hour)); await setSetting(learner, 'reminderMinute', String(t.minute)); }
  }

  async function exportBackup() {
    const data = await exportLearnerData(learner);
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
          try { await restoreLearnerData(learner, res.backup.data); setMsg('Backup restored.'); }
          catch (e) { setMsg(`Restore failed, nothing was changed: ${(e as Error).message}`); }
        } },
      ],
    );
  }

  return (
    <Page>
      <H>Settings</H>

      <Card>
        <T bold size={18}>Appearance</T>
        <T muted size={14}>Mode (now showing {theme.dark ? 'dark' : 'light'} colours)</T>
        <Choice value={settings.mode} options={MODE_OPTIONS} onChange={(mode) => update({ mode })} />
        <T muted size={14}>Colour</T>
        <Choice value={settings.accent} options={ACCENT_OPTIONS} onChange={(accent) => update({ accent })} />
        <T muted size={14}>Text size</T>
        <Choice value={settings.textSize} options={SIZE_OPTIONS} onChange={(textSize) => update({ textSize })} />
        <T muted size={14}>Arabic text size</T>
        <Choice value={settings.arabicSize} options={SIZE_OPTIONS} onChange={(arabicSize) => update({ arabicSize })} />
        <T muted size={14}>Preview (typography test letters, not a word)</T>
        <ArabicText size={32}>{'بَ  بِ  بُ  بْ'}</ArabicText>
      </Card>

      <Card>
        <T bold size={18}>Daily reminder</T>
        <P>Time: {formatTime(time)} ({reminderOn ? 'on' : 'off'})</P>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Btn secondary label="-1 h" onPress={() => shift(-60)} /></View>
          <View style={{ flex: 1 }}><Btn secondary label="-15 m" onPress={() => shift(-15)} /></View>
          <View style={{ flex: 1 }}><Btn secondary label="+15 m" onPress={() => shift(15)} /></View>
          <View style={{ flex: 1 }}><Btn secondary label="+1 h" onPress={() => shift(60)} /></View>
        </View>
        <Btn label={reminderOn ? 'Turn reminder off' : 'Turn reminder on'} onPress={() => saveReminder(!reminderOn, time)} />
      </Card>

      <Card>
        <T bold size={18}>Backup</T>
        <Btn label="Export backup" onPress={exportBackup} />
        <Btn secondary label="Restore from a backup file" onPress={restoreBackup} />
      </Card>

      <Card>
        <T bold size={18}>About</T>
        <Btn secondary label="Sources and licences" onPress={() => router.push('/attribution')} />
        <Btn secondary label="Arabic typography test" onPress={() => router.push('/typography')} />
      </Card>
      {msg ? <P>{msg}</P> : null}
    </Page>
  );
}

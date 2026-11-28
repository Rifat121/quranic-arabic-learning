import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { TimeOfDay } from './reminderTime';

const CHANNEL = 'daily-reminder';

export type ReminderResult = { ok: true } | { ok: false; reason: string };

// Only reports success when the scheduling call returns an id. Cancels old reminders first (no duplicates).
export async function enableReminder(t: TimeOfDay): Promise<ReminderResult> {
  try {
    let granted = (await Notifications.getPermissionsAsync()).granted;
    if (!granted) granted = (await Notifications.requestPermissionsAsync()).granted;
    if (!granted) return { ok: false, reason: 'Notification permission was not granted.' };
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, { name: 'Daily study reminder', importance: Notifications.AndroidImportance.DEFAULT });
    }
    await Notifications.cancelAllScheduledNotificationsAsync();
    const id = await Notifications.scheduleNotificationAsync({
      content: { title: 'Quranic Arabic Teacher', body: 'Time for your study session.' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.hour, minute: t.minute, channelId: CHANNEL },
    });
    return id ? { ok: true } : { ok: false, reason: 'The system did not confirm the reminder.' };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}

export async function disableReminder(): Promise<ReminderResult> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: (e as Error).message };
  }
}

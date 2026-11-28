export type TimeOfDay = { hour: number; minute: number };

export const isValidTime = (t: TimeOfDay) =>
  Number.isInteger(t.hour) && Number.isInteger(t.minute) && t.hour >= 0 && t.hour <= 23 && t.minute >= 0 && t.minute <= 59;

export const formatTime = (t: TimeOfDay) => `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;

export function shiftTime(t: TimeOfDay, deltaMinutes: number): TimeOfDay {
  const total = (((t.hour * 60 + t.minute + deltaMinutes) % 1440) + 1440) % 1440;
  return { hour: Math.floor(total / 60), minute: total % 60 };
}

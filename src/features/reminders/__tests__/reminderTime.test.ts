import { formatTime, shiftTime, isValidTime } from '../reminderTime';

describe('reminder time', () => {
  test('format pads to HH:MM', () => expect(formatTime({ hour: 8, minute: 5 })).toBe('08:05'));
  test('shift forward past midnight wraps', () => expect(shiftTime({ hour: 23, minute: 50 }, 15)).toEqual({ hour: 0, minute: 5 }));
  test('shift backward past midnight wraps', () => expect(shiftTime({ hour: 0, minute: 5 }, -10)).toEqual({ hour: 23, minute: 55 }));
  test('valid / invalid', () => {
    expect(isValidTime({ hour: 23, minute: 59 })).toBe(true);
    expect(isValidTime({ hour: 24, minute: 0 })).toBe(false);
    expect(isValidTime({ hour: 5, minute: -1 })).toBe(false);
    expect(isValidTime({ hour: 5.5, minute: 0 })).toBe(false);
  });
});

import { test, expect } from '@playwright/test';
import { departureGaps, minutesAfterMidnight } from '../../utils/departures';

test('parses AM/PM correctly at noon and midnight', () => {
  expect(minutesAfterMidnight('12:00 am')).toBe(0);
  expect(minutesAfterMidnight('12:00 pm')).toBe(720);
  expect(minutesAfterMidnight(' 7:30 AM ')).toBe(450);
  expect(minutesAfterMidnight('1:05 pm')).toBe(785);
});

test('rejects malformed times instead of silently accepting them', () => {
  for (const invalid of ['13:00 am', '00:30 am', '7:60 am', '7:30', 'No service', '']) {
    expect(() => minutesAfterMidnight(invalid), invalid).toThrow();
  }
});

test('preserves reversed and duplicate departures so assertions can detect them', () => {
  expect(departureGaps(['7:40 am', '7:35 am', '7:35 am'])).toEqual([-5, 0]);
});

test('distinguishes 59-minute and exactly 60-minute intervals', () => {
  expect(departureGaps(['7:00 am', '7:59 am', '8:59 am'])).toEqual([59, 60]);
});

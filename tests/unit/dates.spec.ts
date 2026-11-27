import { test, expect } from '@playwright/test';
import { getTomorrowDate } from '../../utils/dates';

test('returns the next calendar date across a year boundary', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-31T12:00:00-08:00') });

  await expect(getTomorrowDate(page)).resolves.toBe('2027-01-01');
});

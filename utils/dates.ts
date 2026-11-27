import { type Page } from '@playwright/test';

/** Return tomorrow as YYYY-MM-DD using the browser context's configured timezone. */
export async function getTomorrowDate(page: Page): Promise<string> {
  return page.evaluate(() => {
    const date = new Date();
    // Advance a calendar day; adding 24 hours can fail across DST transitions.
    date.setDate(date.getDate() + 1);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  });
}

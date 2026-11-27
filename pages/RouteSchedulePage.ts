import { expect, type Page, type Locator } from '@playwright/test';

export class RouteSchedulePage {
  readonly heading: Locator;
  readonly dateInput: Locator;
  readonly startTimeInput: Locator;
  readonly endTimeInput: Locator;
  readonly searchButton: Locator;
  private readonly table: Locator;
  private readonly firstScheduleResultRow: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('main').getByRole('heading', { level: 2 });
    const schedulesPanel = page.getByRole('tabpanel', { name: 'Schedules', exact: true });
    this.dateInput = schedulesPanel.getByRole('textbox', { name: 'Date', exact: true });
    this.startTimeInput = schedulesPanel.getByRole('textbox', { name: 'Start Time', exact: true });
    this.endTimeInput = schedulesPanel.getByRole('textbox', { name: 'End Time', exact: true });
    this.searchButton = schedulesPanel.getByRole('button', { name: 'Search', exact: true });
    this.table = page.getByRole('table');
    this.firstScheduleResultRow = this.table.locator('tbody tr').first();
  }

  scheduleRowForStop(stopNumber: number): Locator {
    return this.table.getByRole('row').filter({
      has: this.page.getByRole('link', { name: new RegExp(`^#${stopNumber}\\b`) }),
    });
  }

  async displayedDepartures(stopNumber: number): Promise<string[]> {
    await expect(this.searchButton).toBeEnabled();
    await expect(this.scheduleRowForStop(stopNumber)).toBeVisible();
    // Hidden cells contain departures outside the displayed schedule.
    return (await this.scheduleRowForStop(stopNumber).locator('td:visible').allTextContents())
      .map(text => text.trim()).filter(Boolean);
  }

  async searchSchedule(date: string, startTime: string, endTime: string) {
    // Wait for the page to finish loading before editing.
    await expect(this.searchButton).toBeEnabled();
    await this.dateInput.fill(date);
    await this.startTimeInput.fill(startTime);
    await this.endTimeInput.fill(endTime);
    await this.searchButton.click();
    // Wait for the search to finish before reading results.
    await expect(this.searchButton).toBeEnabled();
    await expect(this.firstScheduleResultRow).toBeVisible();
  }

  async openStop(stopNumber: number) {
    await this.table.getByRole('link', { name: new RegExp(`^#${stopNumber}\\b`) }).click();
  }
}

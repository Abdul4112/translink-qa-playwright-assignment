import { type Page, type Locator } from '@playwright/test';

export class BusSchedulesPage {
  readonly heading: Locator;
  private readonly searchInput: Locator;
  private readonly findScheduleButton: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Bus Schedules', exact: true });
    this.searchInput = page.getByRole('searchbox', {
      name: 'Search by transit mode, route #, name, or stop', exact: true,
    });
    this.findScheduleButton = page.getByRole('button', { name: 'Find Schedule', exact: true });
  }

  async searchForRoute(routeNumber: string) {
    await this.searchInput.fill(routeNumber);
    await this.findScheduleButton.click();
  }

  async openRoute(routeNumber: string, destination: string) {
    await this.page.getByRole('link', {
      name: `#${routeNumber} - ${destination}`,
      exact: true,
    }).click();
  }
}

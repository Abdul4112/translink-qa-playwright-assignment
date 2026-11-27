import { type Page, type Locator } from '@playwright/test';

export class HomePage {
  private readonly navigation: Locator;
  private readonly schedulesAndMapsLink: Locator;

  constructor(private readonly page: Page) {
    this.navigation = page.getByRole('navigation', { name: 'Main Navigation', exact: true });
    this.schedulesAndMapsLink = this.navigation.getByRole('link', {
      name: 'Schedules and Maps', exact: true,
    });
  }

  async visit() {
    await this.page.goto('/');
  }

  async openSchedulesFor(service: string) {
    // Desktop navigation expands on hover; clicking the arrow can close it again.
    await this.schedulesAndMapsLink.hover();
    await this.navigation.getByRole('link', { name: service, exact: true }).click();
  }
}

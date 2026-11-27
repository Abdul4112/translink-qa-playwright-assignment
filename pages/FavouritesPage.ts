import { type Page, type Locator } from '@playwright/test';

export class FavouritesPage {
  constructor(private readonly page: Page) {}

  favourite(name: string): Locator {
    return this.page.getByRole('link', { name, exact: true });
  }

  async reload() {
    await this.page.reload();
  }

  async openFavourite(name: string) {
    await this.favourite(name).click();
  }
}

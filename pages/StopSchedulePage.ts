import { type Page, type Locator } from '@playwright/test';

export class StopSchedulePage {
  readonly favouriteDialog: Locator;
  private readonly addFavouriteButton: Locator;
  private readonly favouriteNameInput: Locator;
  private readonly saveFavouriteButton: Locator;
  private readonly manageFavouritesLink: Locator;

  constructor(private readonly page: Page) {
    this.addFavouriteButton = page.getByRole('button', { name: 'Add to favourites', exact: true });
    this.favouriteDialog = page.getByRole('dialog', { name: 'Add to Favourites', exact: true });
    this.favouriteNameInput = this.favouriteDialog.getByRole('textbox', { name: 'Name', exact: true });
    this.saveFavouriteButton = this.favouriteDialog.getByRole('button', { name: 'Add to favourites', exact: true });
    this.manageFavouritesLink = page.getByRole('link', { name: 'Manage my favourites', exact: true });
  }

  heading(stopNumber: number): Locator {
    return this.page.getByRole('main').getByRole('heading', {
      name: new RegExp(`^Stop #\\s*${stopNumber}\\b`),
    });
  }

  async saveFavourite(name: string) {
    await this.addFavouriteButton.click();
    await this.favouriteNameInput.fill(name);
    await this.saveFavouriteButton.click();
  }

  async openFavourites() {
    await this.manageFavouritesLink.click();
  }
}

import { Page, Locator } from '@playwright/test';

export class HotelPage {
  readonly page: Page;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.continueButton = page.locator('button:has-text("Continue"), button:has-text("Select flights"), a:has-text("Continue")').first();
  }

  async continueToFlights() {
    await this.continueButton.waitFor({ state: 'visible', timeout: 10000 });
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.continueButton.click()
    ]);
  }
}

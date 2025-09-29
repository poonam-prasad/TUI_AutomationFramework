import { Page, Locator } from '@playwright/test';

export class FlightsPage {
  readonly page: Page;
  readonly flightOptions: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.flightOptions = page.locator('.flight-option, .flight-card, input[type="radio"]');
    this.continueButton = page.locator('button:has-text("Continue"), button:has-text("Proceed"), button:has-text("Next")').first();
  }

  async selectAvailableFlights() {
    await this.flightOptions.first().waitFor({ state: 'visible', timeout: 10000 });
    // If radio inputs exist, click the first available
    const radio = this.page.locator('input[type="radio"]');
    if (await radio.count() > 0) {
      await radio.first().check();
      console.log('Selected first available flight (radio).');
    } else {
      // Click a visible flight card
      await this.flightOptions.first().click();
      console.log('Selected first available flight (card).');
    }
  }

  async continueToPassengerDetails() {
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.continueButton.click()
    ]);
  }
}

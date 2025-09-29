import { Page, Locator } from '@playwright/test';

export class SearchResultsPage {
  readonly page: Page;
  readonly hotelCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.hotelCards = page.locator('article, .hotel-card, .result-card');
  }

  async pickFirstHotel() {
    await this.hotelCards.first().waitFor({ state: 'visible', timeout: 10000 });
    const first = this.hotelCards.first();
    const name = await first.locator('h3, h2, .hotel-name, .title').first().innerText().catch(() => 'Unknown hotel');
    // Click continue / view details
    // Try a button inside the card
    try {
      await Promise.all([
        this.page.waitForNavigation({ waitUntil: 'networkidle' }),
        first.locator('a:has-text("View"), a:has-text("Select"), button:has-text("View details"), .cta a').first().click({ timeout: 5000 })
      ]);
    } catch (e) {
      // fallback: click the card itself
      await Promise.all([
        this.page.waitForNavigation({ waitUntil: 'networkidle' }),
        first.click({ timeout: 5000 })
      ]);
    }
    console.log('Picked hotel:', name.trim());
    return name.trim();
  }
}

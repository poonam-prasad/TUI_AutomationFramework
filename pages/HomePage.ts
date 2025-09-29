import { Page, Locator, expect } from '@playwright/test';
import { randomInt, pickRandom } from '../utils/random';

export class HomePage {
  readonly page: Page;
  readonly acceptCookiesButton: Locator;
  readonly fromInput: Locator;
  readonly toInput: Locator;
  readonly dateInput: Locator;
  readonly roomsGuestsButton: Locator;
  readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.acceptCookiesButton = page.locator('button:has-text("Accept all")').first();
    this.fromInput = page.locator('input[aria-label*="Leaving from"], input[placeholder*="Leaving from"], input[aria-label*="From"]');
    this.toInput = page.locator('input[aria-label*="Going to"], input[placeholder*="Going to"], input[aria-label*="To"]');
    this.dateInput = page.locator('input[aria-label*="Departure date"], input[placeholder*="Departure date"]');
    this.roomsGuestsButton = page.locator('button:has-text("Rooms & Guests"), button:has-text("Rooms & travellers"), text=Rooms & Guests');
    this.searchButton = page.locator('button:has-text("Search"), button:has-text("Find" )').first();
  }

  async goto() {
    await this.page.goto('/');
  }

  /*async acceptCookies() {
     this.page.locator("button#cmCloseBanner").click();
  }*/

  async acceptCookiesIfPresent() {
    try {
      if (await this.acceptCookiesButton.count() > 0) {
        await this.acceptCookiesButton.click({ force: true });
        console.log('Accepted cookies.');
      }
    } catch (e) {
      console.warn('Accept cookies button not clicked — maybe not present.');
    }
  }

  // Select a random available departure option from dropdown results
  async chooseRandomDeparture() {
    await this.fromInput.click();
    // Wait for suggestions
    const suggestion = this.page.locator('ul[role="listbox"] li').first();
    await suggestion.waitFor({ state: 'visible', timeout: 8000 });
    const items = this.page.locator('ul[role="listbox"] li');
    const count = await items.count();
    const index = randomInt(0, Math.max(0, count - 1));
    const chosen = items.nth(index);
    const text = await chosen.innerText();
    await chosen.click();
    console.log('Selected departure:', text.trim());
    return text.trim();
  }

  async chooseRandomDestination() {
    await this.toInput.click();
    const suggestion = this.page.locator('ul[role="listbox"] li').first();
    await suggestion.waitFor({ state: 'visible', timeout: 8000 });
    const items = this.page.locator('ul[role="listbox"] li');
    const count = await items.count();
    const index = randomInt(0, Math.max(0, count - 1));
    const chosen = items.nth(index);
    const text = await chosen.innerText();
    await chosen.click();
    console.log('Selected destination:', text.trim());
    return text.trim();
  }

  async chooseDepartureDate() {
    // Click the date input and pick the first available date tile
    await this.dateInput.click();
    // Many datepickers render table days with buttons
    const availableDay = this.page.locator('button[aria-disabled="false"], td[role="button"] button:not([disabled])').first();
    await availableDay.waitFor({ state: 'visible', timeout: 8000 });
    const dateText = await availableDay.getAttribute('data-date') || (await availableDay.innerText());
    await availableDay.click();
    console.log('Selected departure date:', dateText);
    return dateText;
  }

  async openRoomsGuests() {
    await this.roomsGuestsButton.click();
  }

  async setRoomsGuests(adults = 2, children = 1, childAge = 5) {
    await this.openRoomsGuests();
    // This part depends heavily on page implementation. We'll attempt to use accessible controls.
    // Increase/decrease adult count
    const adultIncrease = this.page.locator('button[aria-label*="increase" i][aria-label*="adult" i], button:has-text("+")').first();
    const adultValue = this.page.locator('input[name*="adult"], .adults input').first();
    // Bruteforce set adults: click + until value matches
    try {
      // reset/collapse existing first
      let currentAdults:number = 0;
      if (await adultValue.count()) {
        const v = await adultValue.inputValue();
        currentAdults = parseInt(v || '2');
      }
      while ((currentAdults ?? 2) < adults) {
        await adultIncrease.click();
        currentAdults = (currentAdults ?? 2) + 1;
      }
    } catch (e) {
      console.warn('Could not set adults precisely; proceeding.');
    }

    // Add child
    try {
      const childIncrease = this.page.locator('button[aria-label*="increase" i][aria-label*="child" i], button:has-text("Add child"), button:has-text("+")').nth(1);
      await childIncrease.click();
    } catch (e) {
      // fallback: try a button that increments travellers
      try {
        await this.page.locator('button:has-text("Add child")').click({ timeout: 2000 });
      } catch { /** ignore */ }
    }

    // Set child age if a select appears
    try {
      const ageSelect = this.page.locator('select[aria-label*="child age"], select[name*="age"], select');
      if (await ageSelect.count() > 0) {
        const options = await ageSelect.locator('option').allTextContents();
        const chosen = pickRandom(options);
        await ageSelect.selectOption({ label: chosen });
        console.log('Selected child age from options:', chosen);
      } else {
        console.log('No explicit child age select found; using provided childAge:', childAge);
      }
    } catch (e) {
      console.warn('Child age dropdown not found/selected.');
    }

    // Close rooms dialog: find Done/Apply
    try {
      await this.page.locator('button:has-text("Done"), button:has-text("Apply"), button:has-text("Save")').first().click();
    } catch { /** ignore */ }
  }

  async search() {
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'networkidle' }),
      this.searchButton.click()
    ]);
  }
}

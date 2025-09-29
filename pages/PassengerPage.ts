import { Page, Locator, expect } from '@playwright/test';

export class PassengerPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Example: validate required fields show errors
  async validatePassengerErrors() {
    // Attempt to submit empty form to surface validation errors
    // Try to find a submit button
    const submit = this.page.locator('button:has-text("Continue"), button:has-text("Confirm"), button:has-text("Proceed")').first();
    await submit.click().catch(() => console.warn('Submit button click failed when testing errors.'));

    // Common error selectors
    const errorSelectors = [
      '.error, .input-error, .field__error, p.error',
      'text=This field is required',
      'text=Enter a valid',
      'text=Please enter'
    ];

    const found: string[] = [];
    for (const sel of errorSelectors) {
      const locator = this.page.locator(sel);
      if (await locator.count() > 0) {
        const visible = await locator.filter({ has: locator }).allTextContents().catch(() => []);
        if (visible.length) {
          found.push(...visible);
        }
      }
    }

    if (found.length === 0) {
      console.warn('No explicit error messages found — page may validate differently (inline labels, toasts or server side).');
    } else {
      console.log('Validation messages found:');
      found.forEach((m) => console.log('-', m.trim()));
    }

    return found;
  }

  async fillPassengerWithInvalidData() {
    // Try to find name fields and input invalid data to provoke errors
    const firstName = this.page.locator('input[name*="first"], input[placeholder*="First name"], input[aria-label*="First name"]');
    const lastName = this.page.locator('input[name*="last"], input[placeholder*="Last name"], input[aria-label*="Last name"]');
    const email = this.page.locator('input[type="email"], input[name*="email"]');

    if (await firstName.count()) await firstName.first().fill('');
    if (await lastName.count()) await lastName.first().fill('');
    if (await email.count()) await email.first().fill('invalid-email');

    console.log('Filled passenger form with invalid/missing values to test validations.');
  }
}

import { BrowserContext } from '@playwright/test';


// Utility to bypass common Access Denied / Akamai / CDN bot detections.
// This sets headers, viewport, permissions and modifies navigator fields.
export async function hardenAgainstAccessDenied(context: BrowserContext) {
// Override common headers
await context.addInitScript(() => {
// Mock user agent platform
Object.defineProperty(navigator, 'webdriver', { get: () => false });
Object.defineProperty(navigator, 'languages', { get: () => ['en-GB', 'en'] });
Object.defineProperty(navigator, 'plugins', { get: () => [1, 2, 3] });
});


// Add common headers
context.setExtraHTTPHeaders({
'accept-language': 'en-GB,en;q=0.9,en-US;q=0.8',
'sec-ch-ua': '"Chromium";v="118", "Google Chrome";v="118", ";Not A Brand";v="99"',
'sec-ch-ua-mobile': '?0',
'sec-ch-ua-platform': '"Windows"'
});
}
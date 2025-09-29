import { test, expect } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { SearchResultsPage } from '../pages/SearchResultsPage';
import { HotelPage } from '../pages/HotelPage';
import { FlightsPage } from '../pages/FlightsPage';
import { PassengerPage } from '../pages/PassengerPage';
import { BASE_URL } from '../fixtures/test-data';
import { randomInt } from '../utils/random';
import { hardenAgainstAccessDenied } from '../utils/browserUtils';


test.describe('TUI booking happy path (with validations)', () => {
test('Search, select hotel, flights and validate passenger errors', async ({ browser }) => {
// Create context hardened against access denied issues
const context = await browser.newContext({
userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Safari/537.36',
locale: 'en-GB'
});


await hardenAgainstAccessDenied(context);
const page = await context.newPage();


const home = new HomePage(page);
await page.goto(BASE_URL);


await home.acceptCookiesIfPresent();


const departure = await home.chooseRandomDeparture();
const destination = await home.chooseRandomDestination();
const date = await home.chooseDepartureDate();


const childAge = randomInt(2, 11);
await home.setRoomsGuests(2, 1, childAge);


console.log('Test selected data:');
console.log({ departure, destination, date, childAge });


await home.search();


const results = new SearchResultsPage(page);
const hotelName = await results.pickFirstHotel();


const hotel = new HotelPage(page);
await hotel.continueToFlights();


const flights = new FlightsPage(page);
await flights.selectAvailableFlights();
await flights.continueToPassengerDetails();


const passenger = new PassengerPage(page);
console.log('Booking details:');
console.log({ departure, destination, date, childAge, hotelName });


await passenger.fillPassengerWithInvalidData();
const messages = await passenger.validatePassengerErrors();
expect(Array.isArray(messages)).toBeTruthy();


await expect(page).toHaveURL(/passenger|traveller|details|contact/i);


await context.close();
});
});
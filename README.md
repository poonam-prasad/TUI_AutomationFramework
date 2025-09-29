# TUI Playwright Automation

## Setup

1. Clone or unzip the project folder.
2. Install dependencies:

```bash
npm install
npx playwright install
3.	Run tests (headless):
npm test
4.	Run tests headed (visible browser):
npm run test:headed
5.	Debug with Playwright inspector:
npm run test:debug
Notes
•	If selectors stop working, open src/pages/*.ts and adjust locators to match the current site.
•	The test prints selected departure, destination, date, child age and hotel name to console. Look at the test output log for those details.
•	This project is a starting point and follows POM + Playwright best practices. For full coverage, add more tests and tighten selectors.

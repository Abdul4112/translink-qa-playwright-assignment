# TransLink QA Automation

Playwright and TypeScript tests for the TransLink schedules and favourites journey, with optional departure-time validation.

## Requirements covered

- Navigate to Bus schedules and find route 99 toward UBC Exchange.
- Search tomorrow's schedule from 7:30 AM to 8:30 AM.
- Open stop 50913 and save the favourite as `99 UBC B-Line – Morning Schedule`.
- Verify the favourite is visible, persists after reload, and opens the expected stop.
- Optional bonus: check the first four displayed departure times are increasing and less than 60 minutes apart.

## Setup

Requires Node.js 24 and an internet connection for the live website test.

```sh
npm ci
npx playwright install chromium
```

## Run tests

| Command | Purpose |
| --- | --- |
| `npm test` | Run the UI journey and unit tests |
| `npm run test:e2e` | Run only the UI journey |
| `npm run test:unit` | Run unit tests |
| `npm run test:debug` | Step through the UI test in Playwright Inspector |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:ui` | Open Playwright's interactive test runner |
| `npm run typecheck` | Check TypeScript types |
| `npm run report` | Open the latest HTML report |

The browser uses the `America/Vancouver` timezone. On Linux, install browser dependencies with `npx playwright install --with-deps chromium`.

## Project layout

- `tests/ui/` — end-to-end schedule and favourites journey
- `tests/unit/` — departure-time and date helper tests
- `pages/` — page objects and UI interactions
- `utils/` — date and departure-time helpers

Playwright retains traces and screenshots for failed tests in `test-results/`.

## Source

[Public GitHub repository](https://github.com/Abdul4112/translink-qa-playwright-assignment)

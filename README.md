# TransLink QA automation assignment

A complete Playwright + TypeScript implementation of the required browser journey **and the optional departure-time validation**. Runs against the live TransLink website in Chromium, using a fresh browser context for each test.

## Quick start

Install Node.js 24 LTS (the version is also specified in `.nvmrc`), then:

```sh
npm ci
npx playwright install chromium
npm run typecheck
npm test
```

On Linux, use `npx playwright install --with-deps chromium` to install browser system dependencies too.

## Base URL

The starting website is configured once in `playwright.config.ts`:

```ts
baseURL: process.env.BASE_URL || 'https://www.translink.ca',
```

`HomePage.visit()` calls `page.goto('/')`, which Playwright resolves against this base URL. Tests and page objects do not repeat the hostname. By default, no environment configuration is needed.

To override the starting address in macOS/Linux:

```sh
BASE_URL=https://www.translink.ca npm run test:e2e
```

The override changes the starting address only. Subsequent navigation follows the website's actual links, including absolute links; it does not rewrite them. Another environment must provide the same pages, route data, and controls for this scenario to work.

## Run and inspect

| Command | Purpose |
| --- | --- |
| `npm test` | Run the live journey and five focused helper tests |
| `npm run test:headed` | Run with a visible browser |
| `npm run test:e2e` | Run only the complete assignment journey |
| `npm run test:unit` | Run helper tests without accessing TransLink |
| `npm run test:debug` | Step through the journey in Playwright Inspector |
| `npm run test:ui` | Open the interactive test runner |
| `npm run typecheck` | Check TypeScript types |
| `npm run report` | Open the most recent HTML report |

An internet connection and working live TransLink services are needed for the journey. No account, credentials, environment file, or server is required. The dependency lockfile pins the installed versions.

## Requirement coverage

| PDF requirement | Implementation and verification |
| --- | --- |
| 1–3: open homepage, expand Schedules and Maps > Bus, validate loading | Uses the desktop menu; checks the Bus Schedules heading is visible |
| 4–6: search 99 and select UBC-bound service | Uses the labelled search field and Find Schedule; checks the exact route heading against the route number and destination test data |
| 7: tomorrow, 7:30 AM–8:30 AM, Search | Computes tomorrow in Vancouver time; checks form values and waits for Search to become enabled after submission and for a timetable result row to be visible |
| 8: select stop 50913 | Opens that stop from the schedule table; checks the heading for the selected stop number |
| 9–10: add and rename favourite | Uses the favourite dialog and exact required name, `99 UBC B-Line – Morning Schedule` |
| 11: manage favourites and validate | Checks one visible favourite with the required name. Separate additional steps reload to verify persistence and open the link to verify the selected stop heading |
| Bonus: first four timestamps in order, intervals <60 minutes | Reads the first four displayed, nonempty departure cells for stop 50913 before leaving the route table; checks all three adjacent intervals |
| Runnable source and README | npm scripts, pinned dependencies, browser configuration, and these instructions |
| Public source link and interview walkthrough | Source: https://github.com/Abdul4112/translink-qa-playwright-assignment. The interview walkthrough remains a manual activity |

## Structure

```text
pages/
  HomePage.ts                   Homepage and top-menu navigation
  BusSchedulesPage.ts           Route search and destination selection
  RouteSchedulePage.ts          Schedule filters, departure rows, stop navigation
  StopSchedulePage.ts           Stop heading and favourite dialog
  FavouritesPage.ts             Saved favourite lookup and navigation
tests/
  ui/morning-schedule.spec.ts   Journey, business assertions, report evidence
  unit/departures.spec.ts       Time parsing and interval boundary tests
utils/
  dates.ts                     Tomorrow in the browser context timezone
  departures.ts                Strict time parsing and adjacent gaps
playwright.config.ts           Browser, timezone, timeouts, reporting
```

The project uses the Page Object Model (POM). Page objects own locators and UI actions; the test owns scenario data, business assertions, and report attachments. Public readonly locators let the test assert page state without duplicating selectors. `RouteSchedulePage.searchSchedule` waits for the Search button to become enabled after submission and for a timetable result row to be visible. The site disables that button synchronously on submit and re-enables it after rendering. This supports identical repeated results and cached searches without requiring a particular stop. `displayedDepartures(stopNumber)` checks the requested stop row when reading its times. An empty timetable fails explicitly for this expected-service journey.

`visit()` navigates directly to the configured base URL. Methods named `open<Destination>()` follow UI links or menus, as required by the assignment. `searchForRoute`, `saveFavourite`, and `reload` describe their respective actions.

`HomePage.openSchedulesFor(service: string)` shares the menu interaction using the supplied link name. The name must exactly match an available navigation link; a missing or misspelled name fails at runtime. The assignment test uses `'Bus'` and retains its Bus-specific destination assertions; other destinations are not covered by this test.

Each page object receives the same Playwright `Page`, so the journey preserves one isolated browser session. Objects are constructed explicitly in the test; no shared global state or base-class hierarchy is required. The departure calculation utility remains separate from browser interaction and is tested independently. A local helper below the UI test groups the bonus assertions, keeping the journey readable and its supporting checks in the same file.

## Bonus interpretation and evidence

- “In order” is interpreted as strictly increasing: adjacent gaps must be greater than zero and strictly less than 60 minutes. Exactly 60 minutes fails.
- The test preserves the site's displayed order. It never sorts timestamps before checking them.
- Hidden table cells and blank cells are excluded. The site keeps additional departures in the DOM, so reading all cells would check the wrong data.
- The first four displayed timestamps are checked, without filtering them again by our requested clock range. The route-wide schedule can display stop times outside that range; during inspection, a 07:30–08:30 search included such times. This is documented rather than silently discarded.
- The selected morning window does not cross midnight. The parser handles 12 AM/PM correctly; gap calculation deliberately does not treat backwards times as a next-day rollover, which could conceal a sorting defect.
- Fewer than four departures or an invalid timestamp stops the test before the favourites steps. Interval checks use soft assertions so the favourites journey can continue after an ordering or interval failure; any failed bonus assertion still fails the test.
- Interval assertion messages identify the departure pair being checked. The HTML report also includes a screenshot of the saved favourite.

## Live-site differences and reliability

On November 26, 2026, the UBC-bound route result was **#99 - UBC Exchange**, rather than the PDF's **#99 – UBC B-Line**. `BusSchedulesPage.openRoute(routeNumber, destination)` exactly matches the route number and current destination label together. The test supplies `UBC Exchange`; the older PDF label is documented here but is not accepted as a fallback. The exact route heading verifies the selected route number and destination without relying on internal direction IDs. The saved favourite name remains exactly as requested.

The desktop menu expands on hover. The test follows this user navigation, rather than jumping directly to a route URL. Accessible roles and names identify controls. Date, time, and Search locators are scoped to the Schedules tab panel; the `td:visible` selector is used only for the displayed timetable cells.

The browser timezone is `America/Vancouver`; tomorrow is computed as a calendar date at runtime, including daylight-saving and month/year boundaries. Time inputs use the browser's required 24-hour values. No departure times are hard-coded.

Each run starts with empty browser storage, isolating favourites from personal browser data. The context is discarded afterwards. One worker and no automatic retries keep traffic low and make failures visible. The test uses UI assertions and polling instead of fixed sleeps. It does not mock live schedule data or bypass application behaviour.

## Diagnosing failures

Start with the failed named step in `npm run report`. Screenshots and traces are retained under `test-results/` on failure. Open a trace with:

```sh
npx playwright show-trace path/to/trace.zip
```

Check whether the page reports a service error, has changed labels, or shows an unexpected schedule. A live-site failure is not automatically a test defect; use the retained evidence before changing locators or increasing timeouts. Helper tests can run independently with `npm run test:unit`.

## Validation and submission

Local validation on November 27, 2026: **all five tests passed** (the full Chromium journey including bonus, plus four helper tests), and TypeScript checks passed. This is a record of that run, not a guarantee of future live-site availability. Other browsers and CI have not been validated.

The source bundle in `submission/translink-qa-assignment.zip` excludes dependencies, generated reports, the original employer PDF, and private correspondence. Extract it, run the quick-start commands, and review the source before uploading it to your chosen public repository or file-sharing destination. Send HR the accessible link yourself; nothing has been uploaded or sent.

For the interview, practise running the test visibly, explaining how the displayed departure row is selected, and modifying an assertion. The employer asks for work completed by the candidate: this implementation was prepared with AI assistance, so review and adapt it yourself and be transparent about that assistance rather than presenting it as unaided work.

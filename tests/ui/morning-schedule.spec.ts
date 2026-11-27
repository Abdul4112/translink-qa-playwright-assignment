import { test, expect } from '@playwright/test';
import { HomePage } from '../../pages/HomePage';
import { BusSchedulesPage } from '../../pages/BusSchedulesPage';
import { RouteSchedulePage } from '../../pages/RouteSchedulePage';
import { StopSchedulePage } from '../../pages/StopSchedulePage';
import { FavouritesPage } from '../../pages/FavouritesPage';
import { departureGaps } from '../../utils/departures';
import { getTomorrowDate } from '../../utils/dates';

test('save route 99 stop 50913 as a morning schedule favourite', async ({ page }, testInfo) => {
  // Page objects
  const home = new HomePage(page);
  const busSchedules = new BusSchedulesPage(page);
  const routeSchedule = new RouteSchedulePage(page);
  const stopSchedule = new StopSchedulePage(page);
  const favourites = new FavouritesPage(page);

  // Scenario data
  const routeNumber = '99';
  const destination = 'UBC Exchange';
  const stopNumber = 50913;
  const startTime = '07:30';
  const endTime = '08:30';
  const favouriteName = '99 UBC B-Line – Morning Schedule';
  const tomorrow = await getTomorrowDate(page);

  await test.step('1–3: open TransLink and navigate through Schedules and Maps > Bus', async () => {
    await home.visit();
    await home.openSchedulesFor('Bus');
    await expect(busSchedules.heading).toBeVisible();
  });

  await test.step('4–6: search for 99 and select the UBC-bound route', async () => {
    await busSchedules.searchForRoute(routeNumber);
    await busSchedules.openRoute(routeNumber, destination);
    await expect(routeSchedule.heading).toHaveText(`${routeNumber} ${destination}`);
  });

  await test.step(`7: search ${tomorrow} from ${startTime} to ${endTime}`, async () => {
    await routeSchedule.searchSchedule(tomorrow, startTime, endTime);
    await expect(routeSchedule.dateInput).toHaveValue(tomorrow);
    await expect(routeSchedule.startTimeInput).toHaveValue(startTime);
    await expect(routeSchedule.endTimeInput).toHaveValue(endTime);
  });

  await test.step('Bonus: first four displayed departures are ordered and less than 60 minutes apart', async () => {
    const departures = await routeSchedule.displayedDepartures(stopNumber);
    expectValidDepartureIntervals(departures);
  });

  await test.step(`8: open stop ${stopNumber} from the schedule table`, async () => {
    await routeSchedule.openStop(stopNumber);
    await expect(stopSchedule.heading(stopNumber)).toBeVisible();
  });

  await test.step(`9–10: save favourite "${favouriteName}"`, async () => {
    await stopSchedule.saveFavourite(favouriteName);
    await expect(stopSchedule.favouriteDialog).not.toBeVisible();
  });

  await test.step(`11: verify saved favourite "${favouriteName}"`, async () => {
    await stopSchedule.openFavourites();
    const savedFavourite = favourites.favourite(favouriteName);
    await expect(savedFavourite).toBeVisible();

    await testInfo.attach('saved-favourite', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  });

  await test.step('Additional check: favourite remains after reloading', async () => {
    await favourites.reload();
    await expect(favourites.favourite(favouriteName)).toBeVisible();
  });

  await test.step(`Additional check: favourite opens stop ${stopNumber}`, async () => {
    await favourites.openFavourite(favouriteName);
    await expect(stopSchedule.heading(stopNumber)).toBeVisible();
  });
});

/** Check the first four departures are strictly increasing with each gap under 60 minutes. */
function expectValidDepartureIntervals(departures: string[]): void {
  expect(departures.length, 'At least four departures are required')
    .toBeGreaterThanOrEqual(4);

  const firstFour = departures.slice(0, 4);
  const gaps = departureGaps(firstFour);

  // Record interval failures while allowing the favourites journey to continue.
  for (const [index, gap] of gaps.entries()) {
    const pair = `${firstFour[index]} → ${firstFour[index + 1]}`;
    expect.soft(gap, `${pair}: must be in increasing order`).toBeGreaterThan(0);
    expect.soft(gap, `${pair}: must be less than 60 minutes apart`).toBeLessThan(60);
  }
}

import { test, expect, botCard } from './fixtures';

test.describe('first visit', () => {
  test.use({ firstVisit: true });

  test('goes from the welcome page to a newly created bot', async ({ page, asf }) => {
    asf.bots = {};
    await page.goto('/');
    await expect(page).toHaveURL('/welcome');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page).toHaveURL('/bot/new');

    await page.getByRole('button', { name: 'Create' }).click();
    await expect(page.getByText('You have to enter a name')).toBeVisible();

    await page.locator('#Name').fill('delta');
    await page.locator('#SteamLogin').fill('delta-login');
    await page.getByRole('button', { name: 'Create' }).click();

    await expect(page).toHaveURL('/bots');
    await expect(botCard(page, 'delta')).toBeVisible();
    expect(asf.find('POST', 'bot/delta').map(({ body }) => body)).toEqual([{ botConfig: { SteamLogin: 'delta-login' } }]);
  });
});

// Passwords that are not safe in a header are sent in the query instead
for (const password of ['secret', 'pässword']) {
  test(`asks for the IPC password and accepts "${password}"`, async ({ page, asf }) => {
    asf.password = password;
    await page.goto('/commands');
    await expect(page).toHaveURL('/setup');

    await page.locator('#password').fill('wrong');
    await page.getByRole('button', { name: 'Continue' }).click();
    await expect(page.getByText('Invalid password!')).toBeVisible();
    await expect(page).toHaveURL('/setup');

    await page.locator('#password').fill(password);
    await page.locator('#password').press('Enter');
    await expect(page).toHaveURL('/bots');
    await expect(botCard(page, 'alpha')).toBeVisible();

    await page.reload();
    await expect(botCard(page, 'alpha')).toBeVisible();
  });
}

test('works below a path prefix, also when opened on a nested page', async ({ page, asf }) => {
  await page.goto('http://127.0.0.1:4174/ASF/asf-config/IPCPassword/hash');
  await expect(page.locator('#hash')).toBeVisible();
  await page.locator('.modal__close').click();
  await expect(page).toHaveURL('http://127.0.0.1:4174/ASF/asf-config');

  await page.getByRole('link', { name: 'Bots', exact: true }).click();
  await expect(botCard(page, 'bravo').locator('img')).toHaveAttribute('src', '/ASF/images/defaultAvatar.jpg');
  await expect(page.locator('.side-navigation')).toHaveCSS('position', 'fixed');

  await page.getByRole('link', { name: 'Log', exact: true }).click();
  await expect.poll(() => asf.log?.url()).toContain('ws://127.0.0.1:4174/ASF/api/nlog');
  expect(asf.requests.filter(({ pathname }) => !pathname.startsWith('/ASF/api/'))).toEqual([]);
});

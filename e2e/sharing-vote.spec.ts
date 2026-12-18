import { expect, test, type Page } from '@playwright/test';

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
const BRUNCH_ID = '3f6c2a1e-8b4d-4c2a-9f1e-2b7d5c9a0e14';
const DUEL_ID = '7a1d9c3b-2e5f-4b8a-a6c4-1f0e9d8b7c26';
const CORS_HEADERS = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
};

async function mockSupabase(page: Page, sharedLook: object): Promise<string[]> {
  const votes: string[] = [];
  await page.route('http://localhost:54321/**', async (route) => {
    const request = route.request();
    if (request.method() === 'OPTIONS')
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    if (request.url().includes('get_shared_look')) {
      return route.fulfill({ json: sharedLook, headers: CORS_HEADERS });
    }
    if (request.url().includes('vote_shared_look')) {
      votes.push(JSON.parse(request.postData() ?? '{}').vote_choice);
      return route.fulfill({ json: true, headers: CORS_HEADERS });
    }
    return route.fulfill({ status: 404, body: '', headers: CORS_HEADERS });
  });
  return votes;
}

test('un ami vote pour une tenue partagée', async ({ page }) => {
  const look = { name: 'Brunch', image: PIXEL };
  const votes = await mockSupabase(page, {
    id: BRUNCH_ID,
    title: 'Brunch',
    looks: [look],
    votes: ['love'],
  });

  await page.goto(`/partage/${BRUNCH_ID}`);
  await expect(page.getByRole('heading', { name: 'Brunch' })).toBeVisible();
  await page.getByRole('button', { name: /Trop stylé/ }).click();

  await expect(page.getByText('Merci pour ton avis')).toBeVisible();
  await expect(page.getByRole('button', { name: /J’adore/ })).toBeDisabled();
  expect(votes).toEqual(['fire']);
});

test('un ami départage deux tenues', async ({ page }) => {
  const looks = [
    { name: 'Brunch', image: PIXEL },
    { name: 'Soirée', image: PIXEL },
  ];
  const votes = await mockSupabase(page, {
    id: DUEL_ID,
    title: 'Brunch ou Soirée ?',
    looks,
    votes: [],
  });

  await page.goto(`/partage/${DUEL_ID}`);
  await page.getByRole('button', { name: /Soirée/ }).click();

  await expect(page.getByText('Merci pour ton avis')).toBeVisible();
  expect(votes).toEqual(['1']);
});

test('un vote ne se fait qu’une fois, même après rechargement', async ({ page }) => {
  await mockSupabase(page, {
    id: BRUNCH_ID,
    title: 'Brunch',
    looks: [{ name: 'Brunch', image: PIXEL }],
    votes: [],
  });

  await page.goto(`/partage/${BRUNCH_ID}`);
  await page.getByRole('button', { name: /J’adore/ }).click();
  await page.reload();

  await expect(page.getByRole('button', { name: /J’adore/ })).toBeDisabled();
});

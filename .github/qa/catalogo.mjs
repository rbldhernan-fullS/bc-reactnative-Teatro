import { readFileSync } from 'node:fs';

export async function mockCatalog(page) {
  const { plays } = JSON.parse(readFileSync(new URL('../../api/db.json', import.meta.url), 'utf8'));
  const play = { ...plays[0], name: 'Función de ensayo CI' };
  await page.route('https://teatro-qa.test/**', async (route) => {
    const path = new URL(route.request().url()).pathname;
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    if (path === '/plays') return route.fulfill({ json: [play], headers });
    if (path === '/plays/' + play.id) return route.fulfill({ json: play, headers });
    return route.fulfill({ status: 404, headers });
  });
  return play;
}

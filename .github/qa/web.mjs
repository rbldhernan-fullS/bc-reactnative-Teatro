import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serveExport } from './servidor.mjs';
import { mockCatalog } from './catalogo.mjs';
import { mockLogin, signIn } from './sesion.mjs';
import { checkCancellation } from './cancelacion.mjs';

const require = createRequire(new URL('../../starter/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const site = await serveExport(process.argv[2] ?? 'dist');
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const play = await mockCatalog(page);
  await mockLogin(page);
  await page.goto(site.url + '/obra/' + play.id, { waitUntil: 'domcontentloaded' });
  await signIn(page);
  await page
    .getByText(play.name, { exact: true })
    .filter({ visible: true })
    .first()
    .waitFor({ state: 'visible' });
  await page.getByText('Reservar Butacas', { exact: true }).waitFor();
  assert.equal(new URL(page.url()).pathname, '/obra/' + play.id);
  if (process.argv.includes('--cancelacion')) await checkCancellation(page, site.url);
  assert.deepEqual(errors, []);
  console.log('Recorrido web verificado.');
} finally {
  await browser.close();
  await site.close();
}

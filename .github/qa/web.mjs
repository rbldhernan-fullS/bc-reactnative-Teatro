import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { serveExport } from './servidor.mjs';

const require = createRequire(new URL('../../starter/package.json', import.meta.url));
const { chromium } = require('playwright-core');
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const site = await serveExport(process.argv[2] ?? 'dist');
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(site.url);
  await page
    .getByText('Hamlet', { exact: true })
    .filter({ visible: true })
    .first()
    .waitFor({ state: 'visible' });
  assert.deepEqual(errors, []);
  console.log('Recorrido web verificado.');
} finally {
  await browser.close();
  await site.close();
}

import assert from 'node:assert/strict';

export async function checkCancellation(page, base) {
  const key = 'teatro-mmkv:teatro-preferences:teatro-reminders:socio:1';
  await page.evaluate((key) => {
    const reminder = {
      itemId: '1',
      playName: 'Aviso de ensayo',
      notificationId: 'ticket-ci',
      kind: 'show',
      scheduledAt: Date.now() + 86400000,
    };
    localStorage.setItem(
      key,
      JSON.stringify({ state: { reminders: { 1: reminder } }, version: 0 }),
    );
  }, key);
  await page.goto(base + '/ajustes');
  const cancel = page.getByLabel('Cancelar todos los recordatorios', { exact: true });
  async function cancelAndRead() {
    const message = page.waitForEvent('dialog').then(async (dialog) => {
      const text = dialog.message();
      await dialog.accept();
      return text;
    });
    await cancel.click();
    return message;
  }
  const reminders = () =>
    page.evaluate((key) => JSON.parse(localStorage.getItem(key)).state.reminders, key);
  assert.match(await cancelAndRead(), /1 recordatorio sigue pendiente/);
  assert.equal((await reminders())['1'].notificationId, 'ticket-ci');
  assert.match(await cancelAndRead(), /Se canceló el recordatorio/);
  assert.deepEqual(await reminders(), {});
  console.log('Cancelación fallida visible, aviso conservado y reintento correcto.');
}

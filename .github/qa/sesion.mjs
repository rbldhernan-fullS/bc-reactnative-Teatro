export async function mockLogin(page) {
  const profile = {
    id: 1,
    username: 'socio-ci',
    firstName: 'Socio',
    lastName: 'CI',
    email: 'socio@example.test',
  };
  await page.route('https://dummyjson.com/**', async (route) => {
    const headers = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
    if (route.request().method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const path = new URL(route.request().url()).pathname;
    if (path === '/auth/login')
      return route.fulfill({
        json: { ...profile, accessToken: 'qa-access', refreshToken: 'qa-refresh' },
        headers,
      });
    if (path === '/auth/me') return route.fulfill({ json: profile, headers });
    return route.fulfill({ status: 404, headers });
  });
}

export async function signIn(page) {
  await page.getByLabel('Rellenar credenciales de prueba', { exact: true }).click();
  await page.getByLabel('Iniciar sesión', { exact: true }).click();
}

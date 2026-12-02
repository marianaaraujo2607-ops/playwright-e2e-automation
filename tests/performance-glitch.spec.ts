import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

// Este usuário precisa fazer login pela tela, então começa deslogado
test.use({ storageState: { cookies: [], origins: [] } });

test('performance_glitch_user can log in', { tag: '@regression' }, async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.performanceGlitch, PASSWORD);

    // Este usuário tem login lento de propósito (~6 s); só estas asserções esperam mais.
  await expect(page).toHaveURL(/inventory/, { timeout: 15_000 });
  await expect(inventoryPage.title).toHaveText('Products');
});
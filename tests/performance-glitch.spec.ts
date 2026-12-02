import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

// Este usuário precisa fazer login pela tela, então começa deslogado
test.use({ storageState: { cookies: [], origins: [] } });

// O login desse usuário é lento de propósito (~6 s); no CI pode demorar mais.
const SLOW_LOGIN_TIMEOUT = 15_000;

test('performance_glitch_user can log in', { tag: '@regression' }, async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.performanceGlitch, PASSWORD);

  // Espera o estado final que o usuário precisa ver, com o timeout maior só aqui.
  await expect(inventoryPage.title).toHaveText('Products', { timeout: SLOW_LOGIN_TIMEOUT });
  await expect(page).toHaveURL(/inventory/);
});
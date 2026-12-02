import { test as setup, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

const authFile = 'playwright/.auth/user.json';

setup('authenticate as standard user', { tag: ['@smoke', '@regression'] }, async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.standard, PASSWORD);
  await expect(inventoryPage.title).toHaveText('Products');
  await page.context().storageState({ path: authFile });
});
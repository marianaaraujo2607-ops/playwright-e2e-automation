import { test, expect } from '../fixtures';

test('logged-in user sees the product list', { tag: '@regression' }, async ({ page, inventoryPage }) => {
  await page.goto('/inventory.html');

  await expect(inventoryPage.title).toHaveText('Products');
  await expect(inventoryPage.items).toHaveCount(6);
});
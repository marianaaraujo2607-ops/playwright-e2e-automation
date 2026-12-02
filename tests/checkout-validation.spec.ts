import { test, expect } from '../fixtures';

const invalidCheckouts = [
  { title: 'first name missing', first: '', last: 'Araujo', zip: '01310-100', error: 'First Name is required' },
  { title: 'last name missing', first: 'Mariana', last: '', zip: '01310-100', error: 'Last Name is required' },
  { title: 'postal code missing', first: 'Mariana', last: 'Araujo', zip: '', error: 'Postal Code is required' },
  { title: 'all fields missing', first: '', last: '', zip: '', error: 'First Name is required' },
];

for (const c of invalidCheckouts) {
  test(`checkout validation: ${c.title}`, { tag: '@regression' }, async ({ page, checkoutPage }) => {
    await page.goto('/checkout-step-one.html');
    await checkoutPage.fillInfo(c.first, c.last, c.zip);
    await checkoutPage.continue();

    await expect(checkoutPage.error).toContainText(c.error);
    await expect(page).toHaveURL(/checkout-step-one/);
  });
}
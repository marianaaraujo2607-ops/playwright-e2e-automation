import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

// O fluxo começa pelo login, então precisa começar deslogado
test.use({ storageState: { cookies: [], origins: [] } });

// "Item total: $39.98" -> 3998 (centavos evitam erro de arredondamento)
const toCents = (text: string) =>
  Math.round(Number(text.replace(/[^0-9.]/g, '')) * 100);

test('user completes a purchase end to end', { tag: '@smoke' }, async ({
  page,
  loginPage,
  inventoryPage,
  cartPage,
  checkoutPage,
}) => {
  const products = ['Sauce Labs Backpack', 'Sauce Labs Bike Light'];

  await test.step('Log in', async () => {
    await loginPage.goto();
    await loginPage.login(USERS.standard, PASSWORD);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  await test.step('Add two products to the cart', async () => {
    for (const product of products) {
      await inventoryPage.addToCart(product);
    }
    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  await test.step('Check the cart contents', async () => {
    await inventoryPage.openCart();
    await expect(page).toHaveURL(/cart/);
    await expect(cartPage.itemNames).toHaveText(products);
  });

  await test.step('Fill in checkout information', async () => {
    await cartPage.startCheckout();
    await checkoutPage.fillInfo('Mariana', 'Araujo', '01310-100');
    await checkoutPage.continue();
    await expect(page).toHaveURL(/checkout-step-two/);
  });

  await test.step('Verify the order summary math', async () => {
    await expect(checkoutPage.total).toBeVisible();

    const prices = await checkoutPage.itemPrices.allTextContents();
    const itemsTotal = prices.map(toCents).reduce((a, b) => a + b, 0);
    const subtotal = toCents(await checkoutPage.subtotal.innerText());
    const tax = toCents(await checkoutPage.tax.innerText());
    const total = toCents(await checkoutPage.total.innerText());

    expect(subtotal).toBe(itemsTotal);
    expect(tax).toBe(Math.round(subtotal * 0.08)); // o site aplica 8% de imposto
    expect(total).toBe(subtotal + tax);
  });

  await test.step('Finish the order', async () => {
    await checkoutPage.finish();
    await expect(page).toHaveURL(/checkout-complete/);
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });

  await test.step('Cart is empty after the purchase', async () => {
    await checkoutPage.backHomeButton.click();
    await expect(inventoryPage.cartBadge).toHaveCount(0);
  });
});
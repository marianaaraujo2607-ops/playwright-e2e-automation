import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

// Os testes de login precisam começar deslogados
test.use({ storageState: { cookies: [], origins: [] } });

test('standard user can log in', { tag: '@smoke' }, async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(USERS.standard, PASSWORD);

  await expect(page).toHaveURL(/inventory/);
  await expect(inventoryPage.title).toHaveText('Products');
});
const invalidLogins = [
  {
    title: 'locked out user',
    user: USERS.lockedOut,
    pass: PASSWORD,
    error: 'Sorry, this user has been locked out.',
  },
  {
    title: 'wrong password',
    user: USERS.standard,
    pass: 'wrong_password',
    error: 'Username and password do not match any user in this service',
  },
  {
    title: 'unknown user',
    user: 'ghost_user',
    pass: PASSWORD,
    error: 'Username and password do not match any user in this service',
  },
  {
    title: 'empty username',
    user: '',
    pass: PASSWORD,
    error: 'Username is required',
  },
  {
    title: 'empty password',
    user: USERS.standard,
    pass: '',
    error: 'Password is required',
  },
];

for (const c of invalidLogins) {
    test(`login fails: ${c.title}`, { tag: '@regression' }, async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(c.user, c.pass);

    await expect(loginPage.error).toContainText(c.error);
    await expect(page).not.toHaveURL(/inventory/);
  });
}
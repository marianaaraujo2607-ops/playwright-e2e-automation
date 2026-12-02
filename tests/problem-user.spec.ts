import { test, expect } from '../fixtures';
import { USERS, PASSWORD } from '../data/users';

// Este usuário precisa fazer login pela tela, então começa deslogado
test.use({ storageState: { cookies: [], origins: [] } });

test('problem_user: each product shows its own image', { tag: '@regression' }, async ({ loginPage, inventoryPage }) => {
  // Bug conhecido: o site mostra a mesma imagem em todos os produtos.
  // Marcado como "falha esperada" até o site ser corrigido.
  test.fail(true, 'Known site bug: problem_user sees the same image on every product');

  await loginPage.goto();
  await loginPage.login(USERS.problem, PASSWORD);
  await expect(inventoryPage.items).toHaveCount(6);

  const sources = await inventoryPage.items
    .getByRole('img')
    .evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));

  expect(new Set(sources).size).toBe(sources.length);
});
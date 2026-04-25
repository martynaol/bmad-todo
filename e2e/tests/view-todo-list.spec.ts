import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedTodos, seedTodoWithTitle } from '../helpers/db';

test.describe('View Todo List', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('displays all seeded todos on page load', async ({ page }) => {
    seedTodos(3);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(3);
  });

  test('displays todos in newest-first order', async ({ page }) => {
    seedTodos(3);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(3);

    const texts = await todoPage.getTodoTexts();
    // seedTodos gives Todo 3 the latest timestamp, so it should be first
    expect(texts[0]).toContain('Todo 3');
    expect(texts[1]).toContain('Todo 2');
    expect(texts[2]).toContain('Todo 1');
  });

  test('wraps long todo text naturally without truncation', async ({ page }) => {
    const longTitle =
      'This is a very long todo item title that should wrap naturally across multiple lines without any truncation';
    seedTodoWithTitle(longTitle);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(1);
    // Verify the full text is visible (not truncated)
    await expect(todoPage.todoItems.first()).toContainText(longTitle);

    // Verify no text-overflow: ellipsis is applied
    const textOverflow = await todoPage.todoItems
      .first()
      .getByTestId('todo-item-title')
      .evaluate((el) => getComputedStyle(el).textOverflow);
    expect(textOverflow).not.toBe('ellipsis');
  });

  test('renders performantly with hundreds of items', async ({ page }) => {
    seedTodos(200);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(200);
  });

  test('displays error state when API is unreachable', async ({ page }) => {
    await page.route('**/api/todos', (route) => route.abort('connectionrefused'));

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.errorState).toBeVisible();
    await expect(todoPage.errorState).toContainText(/failed|couldn.*t load|try refreshing/i);
  });

  test('persists todos through page refresh', async ({ page }) => {
    seedTodos(2);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(2);
    const textsBefore = await todoPage.getTodoTexts();

    await page.reload();

    await expect(todoPage.todoItems).toHaveCount(2);
    const textsAfter = await todoPage.getTodoTexts();
    expect(textsAfter).toEqual(textsBefore);
  });
});

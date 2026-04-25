import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos } from '../helpers/db';

test.describe('Create a Todo', () => {
  test.beforeEach(() => {
    clearTodos();
  });
  test('creates a todo with valid input and displays it at the top of the list', async ({
    page,
  }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.emptyStateMessage).toBeVisible();

    await todoPage.submitTodo('Buy groceries');

    await expect(todoPage.todoItems).toHaveCount(1);
    await expect(todoPage.todoItems.first()).toContainText('Buy groceries');
    await expect(todoPage.emptyStateMessage).not.toBeVisible();
  });

  test('clears input after successful submission', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('Buy groceries');

    await expect(todoPage.todoInput).toHaveValue('');
  });

  test('newest todo appears at the top of the list', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('First task');
    await expect(todoPage.todoItems).toHaveCount(1);

    await todoPage.submitTodo('Second task');
    await expect(todoPage.todoItems).toHaveCount(2);
    await expect(todoPage.todoItems.first()).toContainText('Second task');
  });

  test('silently rejects empty input', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('');

    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.validationError).not.toBeVisible();
  });

  test('silently rejects whitespace-only input', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('   ');

    await expect(todoPage.todoItems).toHaveCount(0);
    await expect(todoPage.validationError).not.toBeVisible();
  });

  test('shows validation error for input shorter than 2 characters', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('a');

    await expect(todoPage.validationError).toBeVisible();
    await expect(todoPage.validationError).toContainText(
      'Almost there — just need a couple more characters',
    );
    await expect(todoPage.todoItems).toHaveCount(0);
  });

  test('shows validation error for input longer than 100 characters', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    const longText = 'a'.repeat(101);
    await todoPage.submitTodo(longText);

    await expect(todoPage.validationError).toBeVisible();
    await expect(todoPage.validationError).toContainText(
      "That's quite a mouthful — try keeping it under 100 characters",
    );
    await expect(todoPage.todoItems).toHaveCount(0);
  });

  test('clears validation error when user starts typing', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('a');
    await expect(todoPage.validationError).toBeVisible();

    await todoPage.todoInput.fill('ab');
    await expect(todoPage.validationError).not.toBeVisible();
  });

  test('reverts optimistic todo and shows error when API fails', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.emptyStateMessage).toBeVisible();

    // Intercept GET to return empty, then fail POST
    await page.route('**/api/todos', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({ error: 'Internal server error', statusCode: 500 }),
        });
      } else {
        await route.continue();
      }
    });

    await todoPage.submitTodo('This will fail');

    // The optimistic item should be reverted and an error shown
    await expect(todoPage.todoItems).toHaveCount(0, { timeout: 5000 });
    await expect(todoPage.errorState).toBeVisible();
  });

  test('prevents duplicate submissions on rapid clicks', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    // Track POST requests
    const postRequests: unknown[] = [];
    await page.route('**/api/todos', async (route) => {
      if (route.request().method() === 'POST') {
        postRequests.push(route.request().postData());
        // Add a delay to keep the submitting state active
        await new Promise((resolve) => setTimeout(resolve, 1000));
        await route.fulfill({
          status: 201,
          contentType: 'application/json',
          body: JSON.stringify({
            id: 99,
            title: 'Rapid submit test',
            completed: false,
            sortOrder: 1,
            userId: 'default-user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          }),
        });
      } else {
        await route.continue();
      }
    });

    // Type a todo and submit
    await todoPage.todoInput.fill('Rapid submit test');
    await todoPage.todoInput.press('Enter');
    // Immediately try to submit again (input should be disabled)
    await todoPage.todoInput.press('Enter');
    await todoPage.todoInput.press('Enter');

    // Wait for the todo to appear (deterministic wait instead of hard timeout)
    await expect(todoPage.todoItems).toHaveCount(1, { timeout: 5000 });

    // Only one POST request should have been made
    expect(postRequests.length).toBe(1);
  });

  test('persisted: todo survives page refresh', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.submitTodo('Persistent task');
    await expect(todoPage.todoItems).toHaveCount(1);
    await expect(todoPage.todoItems.first()).toContainText('Persistent task');

    // Refresh the page
    await page.reload();

    await expect(todoPage.todoItems).toHaveCount(1);
    await expect(todoPage.todoItems.first()).toContainText('Persistent task');
  });
});

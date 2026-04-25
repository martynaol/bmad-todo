import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { TodoPage } from '../pages/todo-page';
import { clearTodos } from '../helpers/db';

test.describe('App Shell', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('displays "WHAT TO DO?" title on load', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.title).toBeVisible();
    await expect(todoPage.title).toHaveText('WHAT TO DO?');
  });

  test('displays empty state when no todos exist', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.emptyStateMessage).toBeVisible();
    await expect(todoPage.emptyStateHint).toBeVisible();
  });

  test('displays input field with placeholder', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoInput).toBeVisible();
    await expect(todoPage.todoInput).toHaveAttribute('placeholder', 'Write before you forget');
  });

  test('displays error state when API is unreachable', async ({ page }) => {
    // Intercept API calls and force a network error
    await page.route('**/api/todos', (route) => route.abort('connectionrefused'));

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.errorState).toBeVisible();
  });

  test('displays loading state while fetching data', async ({ page }) => {
    // Delay the API response to keep loading state visible
    await page.route('**/api/todos', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.fulfill({ status: 200, contentType: 'application/json', body: '[]' });
    });

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.loadingState).toBeVisible();
    // After delay, loading should disappear and empty state should show
    await expect(todoPage.emptyStateMessage).toBeVisible({ timeout: 5000 });
  });

  test('is responsive at mobile viewport', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.title).toBeVisible();
    await expect(todoPage.todoInput).toBeVisible();
  });

  test('is responsive at desktop viewport', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.title).toBeVisible();
    await expect(todoPage.todoInput).toBeVisible();
  });

  test('passes accessibility checks', async ({ page }) => {
    const todoPage = new TodoPage(page);
    await todoPage.goto();

    // Wait for the app to finish loading
    await expect(todoPage.title).toBeVisible();

    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();

    expect(accessibilityScanResults.violations).toEqual([]);
  });
});

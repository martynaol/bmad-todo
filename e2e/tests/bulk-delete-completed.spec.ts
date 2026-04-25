import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedMixedTodos } from '../helpers/db';

test.describe('Bulk Delete Completed Todos', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('bulk delete button visible when completed items exist', async ({ page }) => {
    seedMixedTodos(['Active task'], ['Done task']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.bulkDeleteButton).toBeVisible();
  });

  test('bulk delete button NOT visible when no completed items exist', async ({ page }) => {
    seedMixedTodos(['Active 1', 'Active 2'], []);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(2);
    await expect(todoPage.bulkDeleteButton).toHaveCount(0);
  });

  test('confirmation prompt shows correct count', async ({ page }) => {
    seedMixedTodos(['Active'], ['Done 1', 'Done 2', 'Done 3']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.clickBulkDelete();

    await expect(todoPage.bulkDeleteConfirmation).toBeVisible();
    await expect(todoPage.bulkDeleteConfirmation).toContainText('Delete 3 completed items?');
  });

  test('confirming deletes all completed items from UI', async ({ page }) => {
    seedMixedTodos(['Active 1', 'Active 2'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(4);

    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();

    await expect(todoPage.completedItems).toHaveCount(0);
    await expect(todoPage.todoItems).toHaveCount(2);
  });

  test('confirming deletes all completed items from database', async ({ page }) => {
    seedMixedTodos(['Active 1'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();

    await expect(todoPage.completedItems).toHaveCount(0);

    // Verify persistence — reload and confirm completed items are gone
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);
    await expect(todoPage.completedItems).toHaveCount(0);
  });

  test('active items remain unchanged after bulk delete', async ({ page }) => {
    seedMixedTodos(['Keep me', 'Also keep me'], ['Delete me', 'And me']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();

    await expect(todoPage.activeItems).toHaveCount(2);
    await expect(todoPage.activeItems.nth(0)).toContainText('Also keep me');
    await expect(todoPage.activeItems.nth(1)).toContainText('Keep me');
  });

  test('cancelling preserves all items unchanged', async ({ page }) => {
    seedMixedTodos(['Active'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(3);

    await todoPage.clickBulkDelete();
    await todoPage.cancelBulkDelete();

    await expect(todoPage.bulkDeleteConfirmation).toHaveCount(0);
    await expect(todoPage.todoItems).toHaveCount(3);
    await expect(todoPage.completedItems).toHaveCount(2);
  });

  test('bulk delete button disappears after all completed items are deleted', async ({ page }) => {
    seedMixedTodos(['Active'], ['Done 1']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.bulkDeleteButton).toBeVisible();

    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();

    await expect(todoPage.completedItems).toHaveCount(0);
    await expect(todoPage.bulkDeleteButton).toHaveCount(0);
  });

  test('singular "item" text when only 1 completed item exists', async ({ page }) => {
    seedMixedTodos(['Active'], ['Done 1']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await todoPage.clickBulkDelete();

    await expect(todoPage.bulkDeleteConfirmation).toContainText('Delete 1 completed item?');
  });

  test('[3.1-E2E-010] toggle item then immediately bulk delete — confirmation shows correct count', async ({
    page,
  }) => {
    // Given 1 active + 3 completed
    seedMixedTodos(['Active'], ['Done 1', 'Done 2', 'Done 3']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.completedItems).toHaveCount(3);

    // When: toggle Done 1 back to active, then immediately click bulk delete
    await todoPage.toggleTodo('Done 1');
    await expect(todoPage.completedItems).toHaveCount(2);

    await todoPage.clickBulkDelete();

    // Then: confirmation should show count=2 (not 3)
    await expect(todoPage.bulkDeleteConfirmation).toContainText('Delete 2 completed items?');
  });

  test('[3.1-E2E-011] bulk delete with API failure — items roll back', async ({ page }) => {
    // Given 1 active + 2 completed
    seedMixedTodos(['Active'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.completedItems).toHaveCount(2);

    // Intercept the bulk delete API call and force it to fail
    await page.route('**/api/todos/completed', (route) => {
      if (route.request().method() === 'DELETE') {
        route.fulfill({ status: 500, body: JSON.stringify({ error: 'Server error' }) });
      } else {
        route.continue();
      }
    });

    // When: confirm bulk delete
    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();

    // Then: completed items should reappear after rollback
    await expect(todoPage.completedItems).toHaveCount(2);
    await expect(todoPage.todoItems).toHaveCount(3);
  });
});

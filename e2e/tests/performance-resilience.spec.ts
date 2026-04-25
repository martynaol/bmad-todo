import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedTodos, seedMixedTodos } from '../helpers/db';

test.describe('Performance and Resilience', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('[3.3-E2E-002] large list initial render — no animation storm', async ({ page }) => {
    // Given 200 items seeded
    seedTodos(200);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems.first()).toBeVisible();

    // Then: on initial load, items should NOT have animation class
    // (skipAnimation gating should prevent todo-item--animate on first render)
    const animatedCount = await todoPage.todoItems.evaluateAll(
      (els) => els.filter((el) => el.classList.contains('todo-item--animate')).length,
    );
    expect(animatedCount).toBe(0);

    // After the initial load completes, creating a NEW item should animate
    await todoPage.submitTodo('New after load');
    await expect(todoPage.todoItems.first()).toContainText('New after load');

    const newItemAnimated = await todoPage.todoItems
      .first()
      .evaluate((el) => el.classList.contains('todo-item--animate'));
    expect(newItemAnimated).toBe(true);
  });

  test('[3.3-E2E-003] multi-tab: delete in Tab A, refetch in Tab B', async ({ page, context }) => {
    // Given 1 active + 2 completed
    seedMixedTodos(['Active'], ['Done 1', 'Done 2']);

    // Tab A: navigate and verify initial state
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(3);

    // Tab B: open same app in a new page within the same context
    const pageB = await context.newPage();
    const todoPageB = new TodoPage(pageB);
    await todoPageB.goto();
    await expect(todoPageB.todoItems).toHaveCount(3);

    // When: bulk delete completed in Tab A
    await todoPage.clickBulkDelete();
    await todoPage.confirmBulkDelete();
    await expect(todoPage.completedItems).toHaveCount(0);
    await expect(todoPage.todoItems).toHaveCount(1);

    // Then: simulate Tab B becoming visible (triggers visibilitychange refetch)
    await pageB.evaluate(() => {
      document.dispatchEvent(new Event('visibilitychange'));
      Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    });

    // Tab B should refetch and show updated state
    await expect(todoPageB.todoItems).toHaveCount(1);
    await expect(todoPageB.completedItems).toHaveCount(0);

    await pageB.close();
  });

  test('[3.3-E2E-004] mid-refresh resilience — refresh during debounce', async ({ page }) => {
    // Given 2 active todos
    seedMixedTodos(['Task A', 'Task B'], []);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.activeItems).toHaveCount(2);

    // When: toggle Task A to completed (starts 300ms debounce)
    await todoPage.toggleTodo('Task A');

    // Verify optimistic UI shows it as completed
    await expect(todoPage.completedItems).toHaveCount(1);

    // Immediately refresh DURING the debounce window (before API call fires)
    await page.reload();

    // Then: server is source of truth — Task A should be active again
    // (the debounced toggle never fired, so server state is unchanged)
    await expect(todoPage.todoItems).toHaveCount(2);

    // Both items should be active (server never received the toggle)
    await expect(todoPage.activeItems).toHaveCount(2);
    await expect(todoPage.completedItems).toHaveCount(0);
  });
});

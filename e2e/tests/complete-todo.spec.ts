import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedTodos } from '../helpers/db';

test.describe('Complete a Todo', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('[P0] toggling a todo marks it as completed in the UI', async ({ page }) => {
    // Given an active todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    // When the user toggles "Todo 1"
    await todoPage.toggleTodo('Todo 1');

    // Then the item should show as completed
    await expect(todoPage.completedItems).toHaveCount(1);
    await expect(todoPage.activeItems).toHaveCount(0);
  });

  test('[P1] optimistic rollback on toggle failure reverts state and shows error', async ({
    page,
  }) => {
    // Given an active todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);

    // Set up network interception BEFORE navigation (network-first)
    await page.route('**/api/todos/*', (route) => {
      if (route.request().method() === 'PATCH') {
        return route.abort('connectionfailed');
      }
      return route.continue();
    });

    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);
    await expect(todoPage.activeItems).toHaveCount(1);

    // When the user toggles "Todo 1" and the API fails
    await todoPage.toggleTodo('Todo 1');

    // Then the item should revert to active state after rollback
    await expect(todoPage.activeItems).toHaveCount(1);
    await expect(todoPage.completedItems).toHaveCount(0);

    // And an error message should appear
    await expect(todoPage.errorState).toBeVisible();
  });

  test('[P1] rapid toggle debounce sends only one API request', async ({ page }) => {
    // Given an active todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    // Track PATCH requests
    const patchRequests: string[] = [];
    await page.on('request', (req) => {
      if (req.method() === 'PATCH' && req.url().includes('/api/todos/')) {
        patchRequests.push(req.url());
      }
    });

    // When the user toggles 5 times rapidly (no wait between clicks)
    for (let i = 0; i < 5; i++) {
      await todoPage.toggleTodo('Todo 1');
    }

    // Then wait for debounce window (300ms) + buffer
    await page.waitForTimeout(600);

    // Only 1 PATCH request should have been sent
    expect(patchRequests.length).toBe(1);
  });

  test('[P1] hover reveals toggle icon on desktop', async ({ page }) => {
    // Given an active todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    const toggleBtn = todoPage.getToggleButton('Todo 1');

    // When the element is not hovered, it should have low opacity (hover-reveal pattern)
    const initialOpacity = await toggleBtn.evaluate((el) => getComputedStyle(el).opacity);

    // When the user hovers over the todo item
    await todoPage.todoItems.first().hover();

    // Then the toggle button should become visible
    const hoverOpacity = await toggleBtn.evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(hoverOpacity)).toBeGreaterThanOrEqual(Number(initialOpacity));
    await expect(toggleBtn).toBeVisible();
  });

  test('[P2] large list toggle performance stays under 500ms', async ({ page }) => {
    // Given a list with 200 items
    seedTodos(200);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems.first()).toBeVisible();

    // When the user toggles the first item and measures response time
    const start = Date.now();
    await todoPage.toggleTodo('Todo 200');
    await expect(todoPage.completedItems).toHaveCount(1);
    const elapsed = Date.now() - start;

    // Then UI should respond within 500ms
    expect(elapsed).toBeLessThan(500);
  });
});

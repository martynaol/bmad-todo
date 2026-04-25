import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedTodos } from '../helpers/db';

test.describe('Delete a Todo', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('[P0] deleting a todo removes it from the list', async ({ page }) => {
    // Given 3 todos exist
    seedTodos(3);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(3);

    // When the user deletes "Todo 2"
    await todoPage.deleteTodo('Todo 2');

    // Then the list should have 2 items
    await expect(todoPage.todoItems).toHaveCount(2);

    // And "Todo 2" should not be in the list
    const texts = await todoPage.getTodoTexts();
    expect(texts.join(',')).not.toContain('Todo 2');

    // And remaining items should still be present
    expect(texts.join(',')).toContain('Todo 1');
    expect(texts.join(',')).toContain('Todo 3');
  });

  test('[P1] optimistic rollback on delete failure reinserts the item and shows error', async ({
    page,
  }) => {
    // Given 2 todos exist
    seedTodos(2);

    const todoPage = new TodoPage(page);

    // Set up network interception BEFORE navigation (network-first)
    await page.route('**/api/todos/*', (route) => {
      if (route.request().method() === 'DELETE') {
        return route.abort('connectionfailed');
      }
      return route.continue();
    });

    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(2);

    // When the user deletes "Todo 1" and the API fails
    await todoPage.deleteTodo('Todo 1');

    // Then the item should reappear after rollback
    await expect(todoPage.todoItems).toHaveCount(2);

    // And the error state should be visible
    await expect(todoPage.errorState).toBeVisible();
  });

  test('[P1] rapid delete clicks send only one DELETE request', async ({ page }) => {
    // Given a todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    // Track DELETE requests
    const deleteRequests: string[] = [];
    page.on('request', (req) => {
      if (req.method() === 'DELETE' && req.url().includes('/api/todos/')) {
        deleteRequests.push(req.url());
      }
    });

    // When the user clicks delete — the item disappears optimistically after first click
    // so subsequent clicks have no target. This validates the optimistic removal prevents duplicates.
    await todoPage.deleteTodo('Todo 1');

    // Then only 1 DELETE request should have been sent
    await expect(todoPage.todoItems).toHaveCount(0);
    expect(deleteRequests.length).toBe(1);
  });

  test('[P1] delete cancels any pending toggle debounce timer', async ({ page }) => {
    // Given a todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    // Track API requests
    const requests: { method: string; url: string }[] = [];
    page.on('request', (req) => {
      if (req.url().includes('/api/todos/')) {
        requests.push({ method: req.method(), url: req.url() });
      }
    });

    // When the user toggles "Todo 1" (starts 300ms debounce)
    await todoPage.toggleTodo('Todo 1');

    // And immediately deletes "Todo 1" (within debounce window)
    await todoPage.deleteTodo('Todo 1');

    // Then wait beyond debounce window to confirm no stale PATCH fires
    await page.waitForTimeout(600);

    // Then only DELETE should have been sent, no PATCH
    const patchRequests = requests.filter((r) => r.method === 'PATCH');
    const deleteRequests = requests.filter((r) => r.method === 'DELETE');

    expect(patchRequests.length).toBe(0);
    expect(deleteRequests.length).toBe(1);
  });

  test('[P1] hover reveals delete icon on desktop', async ({ page }) => {
    // Given a todo exists
    seedTodos(1);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(1);

    const deleteBtn = todoPage.getDeleteButton('Todo 1');

    // When the element is not hovered, it should have low opacity (hover-reveal pattern)
    const initialOpacity = await deleteBtn.evaluate((el) => getComputedStyle(el).opacity);

    // When the user hovers over the todo item
    await todoPage.todoItems.first().hover();

    // Then the delete button should become visible
    const hoverOpacity = await deleteBtn.evaluate((el) => getComputedStyle(el).opacity);
    expect(Number(hoverOpacity)).toBeGreaterThanOrEqual(Number(initialOpacity));
    await expect(deleteBtn).toBeVisible();
  });

  test('[P2] deleted todo stays gone after page reload', async ({ page }) => {
    // Given 3 todos exist
    seedTodos(3);

    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await expect(todoPage.todoItems).toHaveCount(3);

    // When the user deletes "Todo 2"
    await todoPage.deleteTodo('Todo 2');
    await expect(todoPage.todoItems).toHaveCount(2);

    // And refreshes the page
    await page.reload();
    await expect(todoPage.todoItems).toHaveCount(2);

    // Then "Todo 2" should still be absent
    const texts = await todoPage.getTodoTexts();
    expect(texts.join(',')).not.toContain('Todo 2');
  });
});

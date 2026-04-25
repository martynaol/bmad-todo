import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedMixedTodos, seedTodos } from '../helpers/db';

test.describe('Active/Completed List Separation', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('renders active items above completed items', async ({ page }) => {
    seedMixedTodos(['Active 1', 'Active 2'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(4);

    // Active items should appear before completed items
    const items = todoPage.todoItems;
    const classes = await items.evaluateAll((els) =>
      els.map((el) => (el as Element).classList.contains('todo-item--completed')),
    );

    // Find the index where completed items start
    const firstCompletedIdx = classes.indexOf(true);
    const lastActiveIdx = classes.lastIndexOf(false);

    // All active items must come before all completed items
    expect(lastActiveIdx).toBeLessThan(firstCompletedIdx);
  });

  test('shows visual separator between active and completed sections', async ({ page }) => {
    seedMixedTodos(['Active task'], ['Completed task']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.separator).toBeVisible();
  });

  test('does not show separator when all items are active', async ({ page }) => {
    seedTodos(3);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.separator).toHaveCount(0);
  });

  test('toggling a todo to completed moves it to the bottom section', async ({ page }) => {
    seedTodos(3); // Creates Todo 1, Todo 2, Todo 3 (all active)

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(3);

    // Complete "Todo 2"
    await todoPage.toggleTodo('Todo 2');

    // Wait for the UI to update
    await expect(todoPage.completedItems).toHaveCount(1);

    // "Todo 2" should now be the last item (completed sinks to bottom)
    const texts = await todoPage.getTodoTexts();
    expect(texts[texts.length - 1]).toContain('Todo 2');

    // Separator should appear
    await expect(todoPage.separator).toBeVisible();
  });

  test('toggling a completed todo back to active moves it to the active section', async ({
    page,
  }) => {
    seedMixedTodos(['Active 1'], ['Done 1']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.completedItems).toHaveCount(1);

    // Toggle "Done 1" back to active
    await todoPage.toggleTodo('Done 1');

    // Wait for all items to become active
    await expect(todoPage.completedItems).toHaveCount(0);
    await expect(todoPage.activeItems).toHaveCount(2);

    // Separator should disappear (all active now)
    await expect(todoPage.separator).toHaveCount(0);
  });

  test('creating a new todo places it at the top of the active section', async ({ page }) => {
    seedMixedTodos(['Existing active'], ['Existing done']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(2);

    // Create a new todo
    await todoPage.submitTodo('Brand new task');

    await expect(todoPage.todoItems).toHaveCount(3);

    // New todo should be the first item (active section, newest first)
    const texts = await todoPage.getTodoTexts();
    expect(texts[0]).toContain('Brand new task');

    // Completed item should still be last
    const classes = await todoPage.todoItems.evaluateAll((els) =>
      els.map((el) => (el as Element).classList.contains('todo-item--completed')),
    );
    expect(classes[classes.length - 1]).toBe(true);
  });

  test('active items remain visually prominent when majority are completed', async ({ page }) => {
    // 1 active + 5 completed — active must not be buried
    seedMixedTodos(['Only active task'], ['Done 1', 'Done 2', 'Done 3', 'Done 4', 'Done 5']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.activeItems).toHaveCount(1);
    await expect(todoPage.completedItems).toHaveCount(5);

    // Active item should be first
    const firstItem = todoPage.todoItems.first();
    await expect(firstItem).toContainText('Only active task');
    await expect(firstItem).not.toHaveClass(/todo-item--completed/);

    // Active item should have full opacity
    const activeOpacity = await firstItem.evaluate((el) => window.getComputedStyle(el).opacity);
    expect(Number(activeOpacity)).toBe(1);

    // Completed items should have reduced opacity
    const completedOpacity = await todoPage.completedItems
      .first()
      .evaluate((el) => window.getComputedStyle(el).opacity);
    expect(Number(completedOpacity)).toBeLessThan(1);
  });

  test('sort order is maintained after page refresh', async ({ page }) => {
    seedMixedTodos(['Active A', 'Active B'], ['Done X', 'Done Y']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(4);

    // Capture order before refresh
    const textsBefore = await todoPage.getTodoTexts();

    await page.reload();

    await expect(todoPage.todoItems).toHaveCount(4);
    const textsAfter = await todoPage.getTodoTexts();

    expect(textsAfter).toEqual(textsBefore);

    // Active items still before completed items after refresh
    const classes = await todoPage.todoItems.evaluateAll((els) =>
      els.map((el) => (el as Element).classList.contains('todo-item--completed')),
    );
    const firstCompletedIdx = classes.indexOf(true);
    const lastActiveIdx = classes.lastIndexOf(false);
    expect(lastActiveIdx).toBeLessThan(firstCompletedIdx);
  });

  test('[P1] deleting an item maintains active/completed separation order', async ({ page }) => {
    // Given a mixed list with 2 active and 2 completed items
    seedMixedTodos(['Active 1', 'Active 2'], ['Done 1', 'Done 2']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.todoItems).toHaveCount(4);

    // When the user deletes "Active 1"
    await todoPage.deleteTodo('Active 1');

    // Then the count should decrease
    await expect(todoPage.todoItems).toHaveCount(3);

    // And "Active 2" should still be above completed items
    const texts = await todoPage.getTodoTexts();
    const activeIdx = texts.findIndex((t) => t.includes('Active 2'));
    const doneIdx = texts.findIndex((t) => t.includes('Done 1'));
    expect(activeIdx).toBeLessThan(doneIdx);

    // And the separator should still be visible
    await expect(todoPage.separator).toBeVisible();
  });
});

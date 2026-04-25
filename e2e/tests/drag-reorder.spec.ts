import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo-page';
import { clearTodos, seedMixedTodos } from '../helpers/db';

test.describe('Drag and Drop Reorder', () => {
  test.beforeEach(() => {
    clearTodos();
  });

  test('[3.2-E2E-001] drag active item — order persists after refresh', async ({ page }) => {
    // Given 3 active todos (displayed newest-first: Third, Second, First)
    seedMixedTodos(['First', 'Second', 'Third'], []);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.activeItems).toHaveCount(3);

    // Capture initial order
    const initialTexts = await todoPage.getTodoTexts();
    expect(initialTexts[0]).toContain('Third');

    // When: drag the last active item (First) to the top position
    // Use mouse events instead of dragTo() because @dnd-kit uses PointerSensor
    const source = todoPage.activeItems.filter({ hasText: 'First' });
    const target = todoPage.activeItems.filter({ hasText: 'Third' });

    const sourceBox = await source.boundingBox();
    const targetBox = await target.boundingBox();
    if (!sourceBox || !targetBox) throw new Error('Elements not found');

    // Start from center of source
    const sx = sourceBox.x + sourceBox.width / 2;
    const sy = sourceBox.y + sourceBox.height / 2;
    const tx = targetBox.x + targetBox.width / 2;
    const ty = targetBox.y + targetBox.height / 2;

    await page.mouse.move(sx, sy);
    await page.mouse.down();
    // Move past PointerSensor activation constraint (distance: 8)
    await page.mouse.move(sx, sy - 10, { steps: 5 });
    // Move to target position
    await page.mouse.move(tx, ty, { steps: 10 });
    await page.mouse.up();

    // Wait for reorder to settle (debounce is 500ms)
    await page.waitForTimeout(600);

    // Then: verify new order after refresh
    await page.reload();
    await expect(todoPage.activeItems).toHaveCount(3);

    const refreshedTexts = await todoPage.getTodoTexts();
    // First should now be at or near the top
    const firstIndex = refreshedTexts.findIndex((t) => t.includes('First'));
    const thirdIndex = refreshedTexts.findIndex((t) => t.includes('Third'));
    // After drag, order should have changed — First moved up
    expect(firstIndex).toBeLessThan(thirdIndex);
  });

  test('[3.2-E2E-002] completed item is not draggable', async ({ page }) => {
    // Given 1 active + 1 completed
    seedMixedTodos(['Active task'], ['Completed task']);

    const todoPage = new TodoPage(page);
    await todoPage.goto();

    await expect(todoPage.completedItems).toHaveCount(1);

    // Then: completed item should NOT have sortable drag attributes
    const completedItem = todoPage.completedItems.first();
    const ariaRoleDescription = await completedItem.getAttribute('aria-roledescription');
    expect(ariaRoleDescription).toBeNull();

    // Active item SHOULD have sortable role
    const activeItem = todoPage.activeItems.first();
    const activeRoleDescription = await activeItem.getAttribute('aria-roledescription');
    expect(activeRoleDescription).toBe('sortable');
  });
});

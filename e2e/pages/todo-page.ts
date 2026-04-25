import { type Page, type Locator } from '@playwright/test';

export class TodoPage {
  readonly page: Page;
  readonly title: Locator;
  readonly todoInput: Locator;
  readonly emptyStateMessage: Locator;
  readonly emptyStateHint: Locator;
  readonly loadingState: Locator;
  readonly errorState: Locator;
  readonly todoItems: Locator;
  readonly todoList: Locator;
  readonly validationError: Locator;
  readonly completedItems: Locator;
  readonly activeItems: Locator;
  readonly separator: Locator;
  readonly bulkDeleteButton: Locator;
  readonly bulkDeleteConfirmation: Locator;
  readonly confirmDeleteButton: Locator;
  readonly cancelDeleteButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { name: 'WHAT TO DO?' });
    this.todoInput = page.getByLabel('New todo');
    this.emptyStateMessage = page.getByTestId('empty-state-message');
    this.emptyStateHint = page.getByTestId('empty-state-hint');
    this.loadingState = page.getByRole('status', { name: 'Loading todos' });
    this.errorState = page.getByTestId('error-state');
    this.todoItems = page.getByTestId('todo-item');
    this.todoList = page.locator('[aria-label="Todo list"]');
    this.validationError = page.getByTestId('validation-error');
    this.completedItems = page.locator('.todo-item--completed');
    this.activeItems = page.locator('.todo-item:not(.todo-item--completed)');
    this.separator = page.locator('.todo-list__separator');
    this.bulkDeleteButton = page.getByRole('button', { name: 'Remove completed items' });
    this.bulkDeleteConfirmation = page.locator('[role="alertdialog"]');
    this.confirmDeleteButton = this.bulkDeleteConfirmation.getByRole('button', { name: 'Delete' });
    this.cancelDeleteButton = this.bulkDeleteConfirmation.getByRole('button', { name: 'Cancel' });
  }

  async goto() {
    await this.page.goto('/');
  }

  async submitTodo(title: string) {
    await this.todoInput.fill(title);
    await this.todoInput.press('Enter');
  }

  async getTodoTexts(): Promise<string[]> {
    return this.todoItems.allTextContents();
  }

  async toggleTodo(title: string) {
    const item = this.todoItems.filter({ hasText: title });
    await item.locator('.todo-item__toggle').click();
  }

  async deleteTodo(title: string) {
    const item = this.todoItems.filter({ hasText: title });
    await item.getByRole('button', { name: `Delete "${title}"` }).click();
  }

  getDeleteButton(title: string): Locator {
    return this.todoItems
      .filter({ hasText: title })
      .getByRole('button', { name: `Delete "${title}"` });
  }

  getToggleButton(title: string): Locator {
    return this.todoItems.filter({ hasText: title }).locator('.todo-item__toggle');
  }

  async clickBulkDelete() {
    await this.bulkDeleteButton.click();
  }

  async confirmBulkDelete() {
    await this.confirmDeleteButton.click();
  }

  async cancelBulkDelete() {
    await this.cancelDeleteButton.click();
  }
}

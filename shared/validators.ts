import { TODO_TITLE_MIN_LENGTH, TODO_TITLE_MAX_LENGTH } from './constants';

const WHITESPACE_ONLY_REGEX = /^\s*$/;

export function isWhitespaceOnly(value: string): boolean {
  return WHITESPACE_ONLY_REGEX.test(value);
}

export function validateTodoTitle(title: unknown): { valid: boolean; error?: string } {
  if (typeof title !== 'string') {
    return { valid: false, error: 'Title is required and must be a string' };
  }

  if (isWhitespaceOnly(title)) {
    return { valid: false, error: 'Title cannot be empty or whitespace only' };
  }

  const trimmed = title.trim();

  if (trimmed.length < TODO_TITLE_MIN_LENGTH) {
    return {
      valid: false,
      error: `Title must be at least ${TODO_TITLE_MIN_LENGTH} characters`,
    };
  }

  if (trimmed.length > TODO_TITLE_MAX_LENGTH) {
    return {
      valid: false,
      error: `Title must be at most ${TODO_TITLE_MAX_LENGTH} characters`,
    };
  }

  return { valid: true };
}

export function validateReorderPayload(orderedIds: unknown): { valid: boolean; error?: string } {
  if (!Array.isArray(orderedIds)) {
    return { valid: false, error: 'orderedIds must be an array' };
  }
  if (orderedIds.length === 0) {
    return { valid: false, error: 'orderedIds must not be empty' };
  }
  if (orderedIds.some((id) => !Number.isInteger(id) || id <= 0)) {
    return { valid: false, error: 'All IDs must be positive integers' };
  }
  if (new Set(orderedIds).size !== orderedIds.length) {
    return { valid: false, error: 'Duplicate IDs not allowed' };
  }
  return { valid: true };
}

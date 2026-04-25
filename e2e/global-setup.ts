import { clearTodos } from './helpers/db';

export default function globalSetup() {
  try {
    clearTodos();
  } catch {
    // DB may not exist yet — that's fine, tests will start with empty state
  }
}

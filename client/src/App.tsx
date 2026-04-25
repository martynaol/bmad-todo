import { Header } from './components/Header';
import { TodoInput } from './components/TodoInput';
import { TodoList } from './components/TodoList';
import { EmptyState } from './components/EmptyState';
import { LoadingState } from './components/LoadingState';
import { ErrorState } from './components/ErrorState';
import { useTodos } from './hooks/useTodos';
import './App.css';

export function App() {
  const {
    todos,
    loading,
    error,
    addTodo,
    toggleTodo,
    deleteTodo,
    deleteCompletedTodos,
    reorderTodos,
    completedCount,
    submitting,
    isInitialLoad,
  } = useTodos();

  return (
    <div className="app">
      <Header />
      <main className="app__main">
        <TodoInput onSubmit={addTodo} disabled={submitting} />
        {error && !loading && <ErrorState message={error} />}
        <div className="app__content">
          {loading && <LoadingState />}
          {!loading && !error && todos.length === 0 && <EmptyState />}
          {!loading && todos.length > 0 && (
            <TodoList
              todos={todos}
              onToggle={toggleTodo}
              onDelete={deleteTodo}
              onReorder={reorderTodos}
              completedCount={completedCount}
              onDeleteCompleted={deleteCompletedTodos}
              skipAnimation={isInitialLoad}
            />
          )}
        </div>
      </main>
    </div>
  );
}

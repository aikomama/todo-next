"use client";

import { useEffect, useRef, useState } from "react";

type Todo = {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
};

type Filter = "all" | "active" | "completed";

const STORAGE_KEY = "todo-next.todos";

export default function TodoApp() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setTodos(JSON.parse(raw));
    } catch {
      // 壊れたデータは無視して空の状態から始める
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos, loaded]);

  useEffect(() => {
    if (editingId) editInputRef.current?.focus();
  }, [editingId]);

  const addTodo = () => {
    const title = input.trim();
    if (!title) return;
    setTodos((prev) => [
      { id: crypto.randomUUID(), title, completed: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const startEdit = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingText(todo.title);
  };

  const commitEdit = () => {
    const title = editingText.trim();
    if (editingId && title) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, title } : t))
      );
    }
    setEditingId(null);
  };

  const visibleTodos = todos.filter((t) =>
    filter === "active" ? !t.completed : filter === "completed" ? t.completed : true
  );
  const activeCount = todos.filter((t) => !t.completed).length;
  const completedCount = todos.length - activeCount;

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "すべて" },
    { key: "active", label: "未完了" },
    { key: "completed", label: "完了済み" },
  ];

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col gap-6 px-4 py-12">
      <header className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">TODO リスト</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          残り {activeCount} 件 / 全 {todos.length} 件
        </p>
      </header>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          addTodo();
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="やることを入力..."
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 dark:border-neutral-700 dark:bg-neutral-900"
        />
        <button
          type="submit"
          disabled={!input.trim()}
          className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-500 disabled:opacity-40"
        >
          追加
        </button>
      </form>

      <div className="flex items-center justify-between text-sm">
        <div className="flex gap-1">
          {filters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`rounded-full px-3 py-1 transition ${
                filter === key
                  ? "bg-blue-600 text-white"
                  : "text-neutral-600 hover:bg-neutral-200 dark:text-neutral-300 dark:hover:bg-neutral-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          onClick={clearCompleted}
          disabled={completedCount === 0}
          className="text-neutral-500 hover:text-red-500 disabled:opacity-40 dark:text-neutral-400"
        >
          完了済みを削除 ({completedCount})
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {loaded && visibleTodos.length === 0 && (
          <li className="rounded-lg border border-dashed border-neutral-300 py-10 text-center text-neutral-400 dark:border-neutral-700">
            {todos.length === 0 ? "TODO はまだありません" : "該当する TODO がありません"}
          </li>
        )}
        {visibleTodos.map((todo) => (
          <li
            key={todo.id}
            className="group flex items-center gap-3 rounded-lg border border-neutral-200 bg-white px-4 py-3 shadow-sm dark:border-neutral-800 dark:bg-neutral-900"
          >
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => toggleTodo(todo.id)}
              className="size-5 accent-blue-600"
              aria-label={`${todo.title} を完了にする`}
            />
            {editingId === todo.id ? (
              <input
                ref={editInputRef}
                value={editingText}
                onChange={(e) => setEditingText(e.target.value)}
                onBlur={commitEdit}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitEdit();
                  if (e.key === "Escape") setEditingId(null);
                }}
                className="flex-1 rounded border border-blue-400 bg-transparent px-2 py-0.5 outline-none"
              />
            ) : (
              <span
                onDoubleClick={() => startEdit(todo)}
                title="ダブルクリックで編集"
                className={`flex-1 select-none ${
                  todo.completed
                    ? "text-neutral-400 line-through dark:text-neutral-500"
                    : ""
                }`}
              >
                {todo.title}
              </span>
            )}
            <button
              onClick={() => deleteTodo(todo.id)}
              aria-label={`${todo.title} を削除`}
              className="text-neutral-300 opacity-0 transition group-hover:opacity-100 hover:text-red-500 dark:text-neutral-600"
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <footer className="text-center text-xs text-neutral-400 dark:text-neutral-500">
        ダブルクリックで編集 / データはブラウザの localStorage に保存されます
      </footer>
    </main>
  );
}

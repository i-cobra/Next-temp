// app/page.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import Pagination from "@mui/material/Pagination";
import Stack from "@mui/material/Stack";
import TodoItem from "./TodoItem";

type Todo = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);

  const ITEMS_PER_PAGE = 10;
  const [currentPage, setCurrentPage] = useState(0); // 0-based

  useEffect(() => {
    async function fetchTodos() {
      try {
        const res = await fetch(
          "https://jsonplaceholder.typicode.com/todos?_limit=200",
        );
        const data: Todo[] = await res.json();
        setTodos(data);
      } catch (error) {
        console.error("Failed to fetch todos", error);
      } finally {
        setLoading(false);
      }
    }
    fetchTodos();
  }, []);

  const pageCount = Math.max(1, Math.ceil(todos.length / ITEMS_PER_PAGE));

  const currentItems = useMemo(() => {
    const start = currentPage * ITEMS_PER_PAGE;
    return todos.slice(start, start + ITEMS_PER_PAGE);
  }, [todos, currentPage]);

  useEffect(() => {
    const maxPageIndex = Math.max(0, pageCount - 1);
    if (currentPage > maxPageIndex) setCurrentPage(maxPageIndex);
  }, [pageCount, currentPage]);

  const updateTodo = (id: number, title: string) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, title } : t)));
    setEditingId(null);
  };

  const addTodo = () => {
    const title = input.trim();
    if (!title) return;

    setTodos((prev) => [
      { id: Date.now(), title, completed: false, userId: 0 },
      ...prev,
    ]);

    setInput("");
    setCurrentPage(0);
  };

  const deleteTodo = (id: number) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
    if (editingId === id) setEditingId(null);
  };

  // Native DnD reorder within current page slice
  const moveTodoWithinPage = (activeId: number, overId: number) => {
    if (activeId === overId) return;

    const ids = currentItems.map((t) => t.id);
    const from = ids.indexOf(activeId);
    const to = ids.indexOf(overId);
    if (from === -1 || to === -1) return;

    const start = currentPage * ITEMS_PER_PAGE;

    setTodos((prev) => {
      const pageSlice = prev.slice(start, start + ITEMS_PER_PAGE);
      const nextSlice = [...pageSlice];
      const [moved] = nextSlice.splice(from, 1);
      nextSlice.splice(to, 0, moved);
      return [
        ...prev.slice(0, start),
        ...nextSlice,
        ...prev.slice(start + ITEMS_PER_PAGE),
      ];
    });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center bg-white px-16 py-32 dark:bg-black sm:items-start">
        <div className="mb-4 flex w-full items-center justify-between gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Write your task"
            className="flex-1 rounded-xl bg-[#11174a] px-3 py-1 pl-5 text-white"
            onKeyDown={(e) => {
              if (e.key === "Enter") addTodo();
            }}
          />
          <button
            onClick={addTodo}
            className="h-8 w-8 rounded-full bg-purple-500 text-xl font-bold text-white hover:bg-purple-600"
          >
            +
          </button>
        </div>

        {loading ? (
          <div className="w-full py-6 opacity-70">Loading...</div>
        ) : (
          <>
            <ul className="w-full">
              {currentItems.map((todo) => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  deleteTodo={deleteTodo}
                  editingId={editingId}
                  setEditingId={setEditingId}
                  updateTodo={updateTodo}
                  onMove={moveTodoWithinPage}
                />
              ))}
            </ul>

            <div className="mt-6 w-full">
              <Stack spacing={2} alignItems="center" className="mt-6">
                <Pagination
                  count={pageCount}
                  page={currentPage + 1}
                  onChange={(_, value) => setCurrentPage(value - 1)}
                  shape="rounded"
                  showFirstButton
                  showLastButton
                  sx={{
                    "& .MuiPaginationItem-root": {
                      border: "1px solid white",
                      color: "gray",
                    },
                    "& .MuiPaginationItem-root:hover": {
                      backgroundColor: "rgba(255,255,255,0.1)",
                    },
                    "& .Mui-selected": {
                      backgroundColor: "transparent",
                      color: "white",
                      border: "1px solid white",
                      fontWeight: 600,
                    },
                    "& .Mui-selected:hover": {
                      backgroundColor: "rgba(255,255,255,0.15)",
                    },
                  }}
                />
              </Stack>
            </div>
          </>
        )}
      </main>
    </div>
  );
}

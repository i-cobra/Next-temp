// app/TodoItem.tsx
"use client";

import React, { useEffect, useState } from "react";

type Todo = {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
};

type TodoItemProps = {
  todo: Todo;
  deleteTodo: (id: number) => void;
  editingId: number | null;
  setEditingId: (id: number | null) => void;
  updateTodo: (id: number, title: string) => void;
  onMove: (activeId: number, overId: number) => void;
};

export default function TodoItem({
  todo,
  deleteTodo,
  editingId,
  setEditingId,
  updateTodo,
  onMove,
}: TodoItemProps) {
  const isEditing = editingId === todo.id;

  const [input, setInput] = useState(todo.title);
  const [completed, setCompleted] = useState(todo.completed);

  useEffect(() => {
    setInput(todo.title);
  }, [todo.title]);

  const onDragStart: React.DragEventHandler<HTMLLIElement> = (e) => {
    if (isEditing) return;
    e.dataTransfer.setData("text/plain", String(todo.id));
    e.dataTransfer.effectAllowed = "move";
  };

  const onDragOver: React.DragEventHandler<HTMLLIElement> = (e) => {
    if (isEditing) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const onDrop: React.DragEventHandler<HTMLLIElement> = (e) => {
    if (isEditing) return;
    e.preventDefault();
    const activeId = Number(e.dataTransfer.getData("text/plain"));
    if (!Number.isFinite(activeId)) return;
    onMove(activeId, todo.id);
  };

  const startEditing = () => {
    setInput(todo.title);
    setEditingId(todo.id);
  };

  const saveEditing = () => {
    const next = input.trim();
    if (!next) return;
    updateTodo(todo.id, next);
  };

  return (
    <li
      draggable={!isEditing}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDrop={onDrop}
      className="mb-1 flex w-full items-center justify-between gap-2 border-b border-gray-800 py-1"
    >
      <span
        className={`select-none px-2 text-gray-400 hover:cursor-move ${
          isEditing
            ? "cursor-not-allowed opacity-50"
            : "cursor-grab active:cursor-grabbing"
        }`}
        title="Drag to reorder"
      >
        ⋮⋮
      </span>

      <div
        onClick={() => !isEditing && setCompleted(!completed)}
        className="flex flex-1 items-center gap-4"
      >
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
          className="h-5 w-5 cursor-pointer rounded accent-blue-400"
        />
        <input
          value={input}
          readOnly={!isEditing}
          onChange={(e) => setInput(e.target.value)}
          className={`flex-1 bg-transparent outline-none ${
            isEditing ? "border-b border-blue-400" : ""
          } ${completed ? "line-through" : ""}`}
        />
      </div>

      <div>
        <button
          className="mr-1 h-8 w-8 rounded-full dark:bg-blue-500 dark:hover:bg-blue-600"
          onClick={() => (isEditing ? saveEditing() : startEditing())}
        >
          {!isEditing ? "✎" : "💾"}
        </button>

        <button
          className={`h-8 w-8 rounded-full transition ${
            !isEditing
              ? "cursor-pointer dark:bg-red-500 dark:hover:bg-red-600"
              : "cursor-not-allowed bg-gray-400 opacity-50"
          }`}
          onClick={() => deleteTodo(todo.id)}
          disabled={isEditing}
        >
          🗑
        </button>
      </div>
    </li>
  );
}

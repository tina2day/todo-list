import { Trash2 } from "lucide-react";
import type { Todo } from "../types/todo";

type TodoItemProps = {
    todo: Todo;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
};

export default function TodoItem({
    todo,
    onToggle,
    onDelete,
}: TodoItemProps) {
    return (
        <li className={`todo-item ${todo.completed ? "completed" : ""}`}>
            <label className="todo-label">
                <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => onToggle(todo.id)}
                    title={todo.completed ? "Отметить как невыполненную" : "Отметить как выполненную"}
                />

                <span className="todo-title">
                    {todo.title}
                </span>
            </label>

            <button
                type="button"
                className="delete-button"
                onClick={() => onDelete(todo.id)}
                aria-label={`Удалить задачу: ${todo.title}`}
                title="Удалить задачу"
            >
                <Trash2 size={18} aria-hidden="true" />
            </button>
        </li>
    );
}
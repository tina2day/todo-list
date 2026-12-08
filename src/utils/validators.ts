import type { Todo } from "../types/todo";
import type { Theme } from "../components/ThemeToggle";

export function isTodo(value: unknown): value is Todo {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const todo = value as Partial<Todo>;

    return (
        typeof todo.id === "string" &&
        typeof todo.title === "string" &&
        todo.title.trim().length > 0 &&
        typeof todo.completed === "boolean" &&
        typeof todo.createdAt === "number" &&
        Number.isFinite(todo.createdAt)
    );
}

export function isTodoArray(value: unknown): value is Todo[] {
    return Array.isArray(value) && value.every(isTodo);
}

export function isTheme(value: unknown): value is Theme {
    return value === "light" || value === "dark";
}
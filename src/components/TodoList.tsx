import type { Todo, TodoFilter } from "../types/todo";
import TodoItem from "./TodoItem";
import {
    ClipboardList,
    PartyPopper,
    Target,
} from "lucide-react";

type TodoListProps = {
    todos: Todo[];
    filter: TodoFilter;
    onToggle: (id: string) => void;
    onDelete: (id: string) => void;
};

const emptyMessages = {
    all: {
        title: "Пока нет задач",
        description: "Добавьте свою первую задачу и начните планировать.",
        icon: ClipboardList,
    },
    active: {
        title: "Нет активных задач",
        description: "Добавьте новую задачу или немного отдохните.",
        icon: PartyPopper,
    },
    completed: {
        title: "Нет выполненных задач",
        description: "Каждая завершённая задача — маленькая победа.",
        icon: Target,
    },
};

export default function TodoList({
    todos,
    filter,
    onToggle,
    onDelete,
}: TodoListProps) {
    if (todos.length === 0) {
        const message = emptyMessages[filter];
        const Icon = message.icon;

        return (
            <div className="empty-state">
                <div className="empty-icon">
                    <Icon
                        size={36}
                        strokeWidth={1.5}
                        aria-hidden="true"
                    />
                </div>

                <h3>{message.title}</h3>
                <p>{message.description}</p>
            </div>
        );
    }

    return (
        <ul className="todo-list">
            {todos.map((todo) => (
                <TodoItem
                    key={todo.id}
                    todo={todo}
                    onToggle={onToggle}
                    onDelete={onDelete}
                />
            ))}
        </ul>
    );
}
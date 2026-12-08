import { useState, useEffect } from "react";
import { ClipboardCheck } from "lucide-react";

import type {
    Todo,
    TodoFilter as Filter,
    TodoSort as Sort,
} from "./types/todo";
import { isTodoArray, isTheme } from "./utils/validators";
import TodoInput from "./components/TodoInput";
import TodoList from "./components/TodoList";
import TodoFilter from "./components/TodoFilter";
import TodoStats from "./components/TodoStats";
import TodoSort from "./components/TodoSort";
import ThemeToggle from "./components/ThemeToggle";
import type { Theme } from "./components/ThemeToggle";

import { useLocalStorage } from "./hooks/useLocalStorage";

import "./App.css";

export default function App() {
    const [todos, setTodos] = useLocalStorage<Todo[]>(
        "my-tasks",
        [],
        isTodoArray
    );

    const [filter, setFilter] = useState<Filter>("all");
    const [sort, setSort] = useState<Sort>("newest");

    const [systemTheme] = useState<Theme>(() =>
        window.matchMedia("(prefers-color-scheme: dark)").matches
            ? "dark"
            : "light"
    );

    const [theme, setTheme] = useLocalStorage<Theme>(
        "my-tasks-theme",
        systemTheme,
        isTheme
    );

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
    }, [theme]);

    function toggleTheme() {
        setTheme((prev) =>
            prev === "light" ? "dark" : "light"
        );
    }

    const completedCount = todos.filter(
        (todo) => todo.completed
    ).length;

    const counts = {
        all: todos.length,
        active: todos.length - completedCount,
        completed: completedCount,
    };

    const filteredTodos = todos.filter((todo) => {
        switch (filter) {
            case "active":
                return !todo.completed;

            case "completed":
                return todo.completed;

            default:
                return true;
        }
    });

    const sortedTodos = [...filteredTodos].sort((a, b) => {
        switch (sort) {
            case "newest":
                return b.createdAt - a.createdAt;

            case "oldest":
                return a.createdAt - b.createdAt;

            case "alphabet":
                return a.title.localeCompare(b.title, "ru");

            default:
                return 0;
        }
    });

    function addTodo(title: string) {
        const newTodo: Todo = {
            id: crypto.randomUUID(),
            title,
            completed: false,
            createdAt: Date.now(),
        };

        setTodos((prev) => [...prev, newTodo]);
        setFilter("all");
    }

    function toggleTodo(id: string) {
        setTodos((prev) =>
            prev.map((todo) =>
                todo.id === id
                    ? { ...todo, completed: !todo.completed }
                    : todo
            )
        );
    }

    function deleteTodo(id: string) {
        setTodos((prev) =>
            prev.filter((todo) => todo.id !== id)
        );
    }

    return (
        <main className="app">
            <header className="app-header">
                <div className="header-top">
                    <div className="app-eyebrow">
                        <div className="app-icon">
                            <ClipboardCheck
                                size={23}
                                aria-hidden="true"
                            />
                        </div>

                        <span>Личный планировщик</span>
                    </div>

                    <ThemeToggle
                        theme={theme}
                        onToggle={toggleTheme}
                    />
                </div>

                <h1>Мои задачи</h1>
                <p>Маленькие шаги к большим целям.</p>
            </header>

            <TodoStats
                total={counts.all}
                completed={counts.completed}
            />

            <section
                className="todo-panel"
                aria-labelledby="tasks-heading"
            >
                <div className="panel-header">
                    <h2 id="tasks-heading">Список задач</h2>

                    <TodoSort
                        sort={sort}
                        onSortChange={setSort}
                    />
                </div>

                <TodoInput onAdd={addTodo} />

                <TodoFilter
                    filter={filter}
                    onFilterChange={setFilter}
                    counts={counts}
                />

                <TodoList
                    todos={sortedTodos}
                    filter={filter}
                    onToggle={toggleTodo}
                    onDelete={deleteTodo}
                />
            </section>

            <footer className="app-footer">
                Твой день. Твой темп. Твои достижения.
            </footer>
        </main>
    );
}
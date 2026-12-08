import { useState } from "react";
import type { FormEvent } from "react";

type TodoInputProps = {
    onAdd: (title: string) => void;
};

export default function TodoInput({ onAdd }: TodoInputProps) {
    const [title, setTitle] = useState("");

    function handleSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const trimmedTitle = title.trim();

        if (!trimmedTitle) return;

        onAdd(trimmedTitle);
        setTitle("");
    }

    return (
        <form className="todo-form" onSubmit={handleSubmit}>
            <input
                type="text"
                aria-label="Название задачи"
                placeholder="Что нужно сделать?"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={150}
            />

            <button type="submit" disabled={!title.trim()}>
                + Добавить
            </button>
        </form>
    );
}
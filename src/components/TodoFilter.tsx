import type { TodoFilter as Filter } from "../types/todo";

type TodoFilterProps = {
    filter: Filter;
    onFilterChange: (filter: Filter) => void;
    counts: Record<Filter, number>;
};

const filters: { value: Filter; label: string }[] = [
    { value: "all", label: "Все" },
    { value: "active", label: "Активные" },
    { value: "completed", label: "Выполненные" },
];

export default function TodoFilter({
    filter,
    onFilterChange,
    counts,
}: TodoFilterProps) {
    return (
        <div className="todo-filters" role="group" aria-label="Фильтрация задач">
            {filters.map(({ value, label }) => (
                <button
                    key={value}
                    type="button"
                    className={`filter-button ${filter === value ? "active" : ""}`}
                    onClick={() => onFilterChange(value)}
                    aria-pressed={filter === value}
                >
                    {label}
                    <span className="filter-count">
                        {counts[value]}
                    </span>
                </button>
            ))}
        </div>
    );
}
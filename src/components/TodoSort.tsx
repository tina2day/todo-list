import { ArrowDownUp } from "lucide-react";
import type { TodoSort as Sort } from "../types/todo";

type TodoSortProps = {
    sort: Sort;
    onSortChange: (sort: Sort) => void;
};

export default function TodoSort({
    sort,
    onSortChange,
}: TodoSortProps) {
    return (
        <div className="todo-sort">
            <ArrowDownUp size={16} aria-hidden="true" />

            <select
                aria-label="Сортировка задач"
                value={sort}
                onChange={(e) => {
                    onSortChange(e.target.value as Sort);
                }}
            >
                <option value="newest">Сначала новые</option>
                <option value="oldest">Сначала старые</option>
                <option value="alphabet">По названию</option>
            </select>
        </div>
    );
}
export type Todo = {
    id: string;
    title: string;
    completed: boolean;
    createdAt: number;
};
export type TodoFilter = "all" | "active" | "completed";
export type TodoSort = "newest" | "oldest" | "alphabet";
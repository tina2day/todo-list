import { Moon, Sun } from "lucide-react";

export type Theme = "light" | "dark";

type ThemeToggleProps = {
    theme: Theme;
    onToggle: () => void;
};

export default function ThemeToggle({
    theme,
    onToggle,
}: ThemeToggleProps) {
    const isDark = theme === "dark";

    const label = isDark
        ? "Включить светлую тему"
        : "Включить тёмную тему";

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={onToggle}
            aria-label={label}
            title={label}
        >
            {isDark ? (
                <Sun size={21} aria-hidden="true" />
            ) : (
                <Moon size={21} aria-hidden="true" />
            )}
        </button>
    );
}
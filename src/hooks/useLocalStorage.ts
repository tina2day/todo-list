import { useState, useEffect } from "react";

export function useLocalStorage<T>(
    key: string,
    initialValue: T,
    validate: (value: unknown) => value is T
) {
    const [value, setValue] = useState<T>(() => {
        try {
            const storedValue = localStorage.getItem(key);

            if (storedValue === null) {
                return initialValue;
            }

            const parsedValue: unknown = JSON.parse(storedValue);

            return validate(parsedValue)
                ? parsedValue
                : initialValue;

        } catch {
            return initialValue;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.error("Ошибка сохранения данных:", error);
        }
    }, [key, value]);

    return [value, setValue] as const;
}
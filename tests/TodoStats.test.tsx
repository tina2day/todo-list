import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import TodoStats from '../src/components/TodoStats';

describe('Расчёт прогресса', () => {
    it.each([
        [0, 0, 0, 'Время начинать!'],
        [4, 0, 0, 'Всё получится!'],
        [4, 1, 25, 'Хорошее начало!'],
        [4, 2, 50, 'Отличный темп!'],
        [4, 3, 75, 'Почти у цели!'],
        [4, 4, 100, 'Все задачи выполнены!'],
        [200, 199, 99, 'Почти у цели!'],
        [1000, 1, 0, 'Хорошее начало!'],
    ] as const)('при %i задачах и %i выполненных отображает %i%%', (total, completed, percent, message) => {
        render(<TodoStats total={total} completed={completed} />);
        expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', String(percent));
        expect(screen.getByText(`${percent}%`)).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: message })).toBeInTheDocument();
        expect(screen.getByText(`Выполнено: ${completed} из ${total}`)).toBeInTheDocument();
    });
});
